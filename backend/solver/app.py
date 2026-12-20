"""
app.py — Isolated internal Flask solver service (`solver`) for Vercel Services

Handles 2x2 solving via the pre-built wheel at wheels/rubikscubennnsolver-*.whl.
3x3 cubes are solved by the `api` Node.js service via WebAssembly (wasmSolver.js).
4x4 is not supported on Vercel — lookup tables (~400 MB) exceed /tmp limits.

In Vercel multi-service mode, this service is INTERNAL ONLY (no public rewrite).
The `api` service invokes it via the injected `SOLVER_URL` service binding:
  POST <SOLVER_URL>/solve  ->  { size, state }
"""

import logging
import os
import tempfile

from flask import Flask, jsonify, request

logging.getLogger().setLevel(logging.ERROR)

FACE_ORDER = ['U', 'R', 'F', 'D', 'L', 'B']
FACE_COLORS = {'U': 'W', 'R': 'R', 'F': 'G', 'D': 'Y', 'L': 'O', 'B': 'B'}
TOKEN_TO_SOLVER = {'W': 'U', 'R': 'R', 'G': 'F', 'Y': 'D', 'O': 'L', 'B': 'B'}

SOLVER_WIDE_TO_CANONICAL = {
    'Uw': ['U', 'u'], 'Dw': ['D', 'd'], 'Rw': ['R', 'r'],
    'Lw': ['L', 'l'], 'Fw': ['F', 'f'], 'Bw': ['B', 'b'],
}
SOLVER_INNER_TO_CANONICAL = {
    '2U': ['u'], '2D': ['d'], '2R': ['r'],
    '2L': ['l'], '2F': ['f'], '2B': ['b'],
}

app = Flask(__name__)


def remap_face_for_solver(face, stickers, size):
    """Flip U/D rows — vendored solver stores them in opposite vertical order."""
    if face not in ('U', 'D'):
        return stickers
    result = []
    for row in range(size):
        source_row = size - 1 - row
        start = source_row * size
        result.extend(stickers[start:start + size])
    return result


def flatten_state_for_solver(state):
    """Convert { U:[...], R:[...], ... } to a flat URFDLB string with solver face letters."""
    size = int(round(len(state['U']) ** 0.5))
    parts = []
    for face in FACE_ORDER:
        mapped = remap_face_for_solver(face, state[face], size)
        parts.append(''.join(TOKEN_TO_SOLVER[t] for t in mapped))
    return ''.join(parts)


def create_solved_state(size):
    return {face: [FACE_COLORS[face]] * (size * size) for face in FACE_ORDER}


def split_move_suffix(move):
    if move.endswith('2'):
        return move[:-1], '2'
    if move.endswith("'"):
        return move[:-1], "'"
    return move, ''


def normalize_solver_moves(raw_moves, size):
    """Translate vendored solver move notation to our canonical notation."""
    result = []
    for move in raw_moves:
        token = move.strip()
        if not token:
            continue
        if size != 4:
            result.append(token)
            continue
        base, suffix = split_move_suffix(token)
        if base in SOLVER_WIDE_TO_CANONICAL:
            result.extend(m + suffix for m in SOLVER_WIDE_TO_CANONICAL[base])
        elif base in SOLVER_INNER_TO_CANONICAL:
            result.extend(m + suffix for m in SOLVER_INNER_TO_CANONICAL[base])
        else:
            result.append(token)
    return result


def solve_nxn(state, size):
    # Vercel's filesystem is read-only except /tmp.
    # The library writes lookup-tables to the working directory, so redirect it.
    os.chdir('/tmp' if os.path.isdir('/tmp') else tempfile.gettempdir())
    flat = flatten_state_for_solver(state)

    if size == 2:
        from rubikscubennnsolver.RubiksCube222 import RubiksCube222
        cube = RubiksCube222(flat, 'URFDLB', None)
    else:
        from rubikscubennnsolver.RubiksCube444 import RubiksCube444
        cube = RubiksCube444(flat, 'URFDLB', None)

    cube.enable_print_cube = False
    cube.sanity_check()
    cube.solve([])

    raw_moves = [s for s in cube.solution if not s.startswith('COMMENT')]
    move_count = cube.get_solution_len_minus_rotates(cube.solution)
    canonical = normalize_solver_moves(raw_moves, size)

    return {
        'moves': canonical,
        'estimatedMoveCount': move_count,
        'state': create_solved_state(size),
        'solver': f'python-nxn-{size}',
    }


def handle_solve(body):
    size = int(body.get('size', 3))
    state = body.get('state')

    if not state or not isinstance(state, dict):
        raise ValueError("Missing or invalid 'state' in request body.")
    if size not in (2, 3, 4):
        raise ValueError(f"Unsupported cube size: {size}. Must be 2, 3, or 4.")

    if size == 3:
        raise NotImplementedError('3x3 cubes are solved by the api service via WebAssembly.')
    if size == 4:
        raise NotImplementedError(
            '4x4 solving is not available in the deployed version — '
            'run the app locally with `npm run dev` to solve 4x4 cubes.'
        )
    return solve_nxn(state, size)  # size == 2


@app.route('/', methods=['GET'])
@app.route('/health', methods=['GET'])
def health():
    return jsonify({'ok': True, 'service': 'rubiks-nxn-solver'}), 200


@app.route('/', methods=['POST'])
@app.route('/solve', methods=['POST'])
def solve():
    try:
        body = request.get_json(silent=True) or {}
        result = handle_solve(body)
        result['size'] = int(body.get('size', 3))
        return jsonify(result), 200
    except ValueError as exc:
        return jsonify({'error': {'code': 'VALIDATION_ERROR', 'message': str(exc)}}), 400
    except NotImplementedError as exc:
        return jsonify({'error': {'code': 'NOT_SUPPORTED', 'message': str(exc)}}), 501
    except Exception as exc:
        return jsonify({'error': {'code': 'SOLVER_FAILURE', 'message': str(exc)}}), 500
