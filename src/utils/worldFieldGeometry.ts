export type WorldFieldGeometry = {
  x: number
  y: number
  width: number
  height: number
  labelX: number
  labelY: number
}

export function getWorldFieldGeometry(
  mapWidth: number,
  mapHeight: number,
): WorldFieldGeometry {
  const x = mapWidth * 0.035
  const y = 122
  const width = mapWidth * 0.93
  const height = Math.max(280, mapHeight - y - 34)

  return {
    x,
    y,
    width,
    height,
    labelX: x + 24,
    labelY: y + height - 22,
  }
}
