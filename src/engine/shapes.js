// Polyomino shapes for 8x8 puzzle gameplay
// Matrix values: 1 = filled cell, 0 = empty cell

export const BLOCK_COLORS = ['cyan', 'purple', 'pink', 'orange', 'yellow', 'green'];

export const SHAPE_CATALOG = [
  // Single & small lines (weight higher for playability & recovery)
  { id: 'dot_1', name: '1x1', matrix: [[1]], weight: 4 },
  { id: 'line_2_h', name: '1x2', matrix: [[1, 1]], weight: 7 },
  { id: 'line_2_v', name: '2x1', matrix: [[1], [1]], weight: 7 },
  { id: 'line_3_h', name: '1x3', matrix: [[1, 1, 1]], weight: 8 },
  { id: 'line_3_v', name: '3x1', matrix: [[1], [1], [1]], weight: 8 },
  { id: 'line_4_h', name: '1x4', matrix: [[1, 1, 1, 1]], weight: 6 },
  { id: 'line_4_v', name: '4x1', matrix: [[1], [1], [1], [1]], weight: 6 },
  { id: 'line_5_h', name: '1x5', matrix: [[1, 1, 1, 1, 1]], weight: 4 },
  { id: 'line_5_v', name: '5x1', matrix: [[1], [1], [1], [1], [1]], weight: 4 },

  // Squares & Rectangles
  {
    id: 'square_2',
    name: '2x2',
    matrix: [
      [1, 1],
      [1, 1],
    ],
    weight: 9,
  },
  {
    id: 'square_3',
    name: '3x3',
    matrix: [
      [1, 1, 1],
      [1, 1, 1],
      [1, 1, 1],
    ],
    weight: 4,
  },
  {
    id: 'rect_2x3',
    name: '2x3',
    matrix: [
      [1, 1, 1],
      [1, 1, 1],
    ],
    weight: 4,
  },
  {
    id: 'rect_3x2',
    name: '3x2',
    matrix: [
      [1, 1],
      [1, 1],
      [1, 1],
    ],
    weight: 4,
  },

  // Small 2x2 Corners (3-cell L shapes)
  {
    id: 'corner_tl',
    name: 'Corner TL',
    matrix: [
      [1, 1],
      [1, 0],
    ],
    weight: 6,
  },
  {
    id: 'corner_tr',
    name: 'Corner TR',
    matrix: [
      [1, 1],
      [0, 1],
    ],
    weight: 6,
  },
  {
    id: 'corner_bl',
    name: 'Corner BL',
    matrix: [
      [1, 0],
      [1, 1],
    ],
    weight: 6,
  },
  {
    id: 'corner_br',
    name: 'Corner BR',
    matrix: [
      [0, 1],
      [1, 1],
    ],
    weight: 6,
  },

  // Large 3x3 Corners (5-cell L shapes)
  {
    id: 'big_corner_tl',
    name: 'Big L TL',
    matrix: [
      [1, 1, 1],
      [1, 0, 0],
      [1, 0, 0],
    ],
    weight: 4,
  },
  {
    id: 'big_corner_tr',
    name: 'Big L TR',
    matrix: [
      [1, 1, 1],
      [0, 0, 1],
      [0, 0, 1],
    ],
    weight: 4,
  },
  {
    id: 'big_corner_bl',
    name: 'Big L BL',
    matrix: [
      [1, 0, 0],
      [1, 0, 0],
      [1, 1, 1],
    ],
    weight: 4,
  },
  {
    id: 'big_corner_br',
    name: 'Big L BR',
    matrix: [
      [0, 0, 1],
      [0, 0, 1],
      [1, 1, 1],
    ],
    weight: 4,
  },

  // Standard 4-cell L & J tetrominoes
  {
    id: 'l_down',
    name: 'L',
    matrix: [
      [1, 0],
      [1, 0],
      [1, 1],
    ],
    weight: 5,
  },
  {
    id: 'j_down',
    name: 'J',
    matrix: [
      [0, 1],
      [0, 1],
      [1, 1],
    ],
    weight: 5,
  },
  {
    id: 'l_right',
    name: 'L Right',
    matrix: [
      [1, 1, 1],
      [1, 0, 0],
    ],
    weight: 5,
  },
  {
    id: 'j_right',
    name: 'J Right',
    matrix: [
      [1, 1, 1],
      [0, 0, 1],
    ],
    weight: 5,
  },
  {
    id: 'l_up',
    name: 'L Up',
    matrix: [
      [1, 1],
      [0, 1],
      [0, 1],
    ],
    weight: 5,
  },
  {
    id: 'j_up',
    name: 'J Up',
    matrix: [
      [1, 1],
      [1, 0],
      [1, 0],
    ],
    weight: 5,
  },
  {
    id: 'l_left',
    name: 'L Left',
    matrix: [
      [0, 0, 1],
      [1, 1, 1],
    ],
    weight: 5,
  },
  {
    id: 'j_left',
    name: 'J Left',
    matrix: [
      [1, 0, 0],
      [1, 1, 1],
    ],
    weight: 5,
  },

  // T tetrominoes
  {
    id: 't_down',
    name: 'T Down',
    matrix: [
      [1, 1, 1],
      [0, 1, 0],
    ],
    weight: 5,
  },
  {
    id: 't_up',
    name: 'T Up',
    matrix: [
      [0, 1, 0],
      [1, 1, 1],
    ],
    weight: 5,
  },
  {
    id: 't_right',
    name: 'T Right',
    matrix: [
      [1, 0],
      [1, 1],
      [1, 0],
    ],
    weight: 5,
  },
  {
    id: 't_left',
    name: 'T Left',
    matrix: [
      [0, 1],
      [1, 1],
      [0, 1],
    ],
    weight: 5,
  },

  // S & Z tetrominoes
  {
    id: 's_h',
    name: 'S Horiz',
    matrix: [
      [0, 1, 1],
      [1, 1, 0],
    ],
    weight: 4,
  },
  {
    id: 'z_h',
    name: 'Z Horiz',
    matrix: [
      [1, 1, 0],
      [0, 1, 1],
    ],
    weight: 4,
  },
  {
    id: 's_v',
    name: 'S Vert',
    matrix: [
      [1, 0],
      [1, 1],
      [0, 1],
    ],
    weight: 4,
  },
  {
    id: 'z_v',
    name: 'Z Vert',
    matrix: [
      [0, 1],
      [1, 1],
      [1, 0],
    ],
    weight: 4,
  },
];

/**
 * Extract normalized cell coordinates [{r, c}] and dimensions from a shape matrix.
 */
export function buildBlockFromShape(shape, colorKey, uid) {
  const height = shape.matrix.length;
  const width = shape.matrix[0].length;
  const cells = [];
  for (let r = 0; r < height; r++) {
    for (let c = 0; c < width; c++) {
      if (shape.matrix[r][c] === 1) {
        cells.push({ r, c });
      }
    }
  }
  return {
    id: uid,
    shapeId: shape.id,
    name: shape.name,
    matrix: shape.matrix,
    cells,
    width,
    height,
    colorKey,
  };
}
