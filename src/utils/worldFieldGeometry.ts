export type WorldFieldGeometry = {
  x: number
  y: number
  width: number
  height: number
  centerX: number
  worldBaselineY: number
  chineseY: number
  subtitleY: number
  fontSize: number
  hitX: number
  hitY: number
  hitWidth: number
  hitHeight: number
  labelX: number
  labelY: number
}

export type WorldRelationAnchor = {
  x: number
  y: number
  curve: number
}

function clamp(minimum: number, value: number, maximum: number): number {
  return Math.max(minimum, Math.min(value, maximum))
}

export function getWorldFieldGeometry(
  mapWidth: number,
  mapHeight: number,
  focusMode = false,
): WorldFieldGeometry {
  const centerX = mapWidth / 2
  const targetWidthRatio = focusMode ? 0.78 : 0.74
  const fluidFontSize = clamp(
    86,
    mapWidth * (focusMode ? 0.205 : 0.19),
    240,
  )
  const fontSize = Math.min(
    fluidFontSize,
    (mapWidth * targetWidthRatio) / 3.74,
  )
  const width = fontSize * 3.74
  const worldBaselineY = mapHeight * (focusMode ? 0.49 : 0.46)
  const chineseY = worldBaselineY + fontSize * 0.22
  const subtitleY = chineseY + clamp(24, fontSize * 0.15, 32)
  const x = centerX - width / 2
  const y = worldBaselineY - fontSize * 0.78
  const height = subtitleY - y + 12
  const hitWidth = clamp(220, mapWidth * 0.28, 340)
  const hitHeight = clamp(48, fontSize * 0.3, 64)
  const hitX = centerX - hitWidth / 2
  const hitY = chineseY - 18

  return {
    x,
    y,
    width,
    height,
    centerX,
    worldBaselineY,
    chineseY,
    subtitleY,
    fontSize,
    hitX,
    hitY,
    hitWidth,
    hitHeight,
    labelX: centerX - 76,
    labelY: subtitleY + 8,
  }
}

export function getWorldRelationAnchors(
  geometry: WorldFieldGeometry,
): Record<string, WorldRelationAnchor> {
  const halfWidth = geometry.width / 2
  const upperY = geometry.worldBaselineY - geometry.fontSize * 0.22
  const lowerY = geometry.worldBaselineY + geometry.fontSize * 0.11

  return {
    labor: {
      x: geometry.centerX - halfWidth * 0.62,
      y: lowerY,
      curve: -18,
    },
    work: {
      x: geometry.centerX - halfWidth * 0.18,
      y: lowerY + 10,
      curve: 12,
    },
    action: {
      x: geometry.centerX + halfWidth * 0.58,
      y: lowerY,
      curve: 18,
    },
    fabrication: {
      x: geometry.centerX - halfWidth * 0.34,
      y: upperY,
      curve: -14,
    },
    'common-world': {
      x: geometry.centerX + halfWidth * 0.36,
      y: upperY + 8,
      curve: 14,
    },
  }
}
