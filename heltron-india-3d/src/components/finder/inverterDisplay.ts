export function paintInverterDisplay(
  context: CanvasRenderingContext2D,
  backup: boolean,
  watts: number,
) {
  context.fillStyle = "#162823";
  context.fillRect(0, 0, 256, 104);
  context.fillStyle = backup ? "#ffc78b" : "#9cdfbe";
  context.font = "bold 25px monospace";
  context.fillText(backup ? "BACKUP" : "MAINS", 14, 34);
  context.font = "bold 47px monospace";
  context.fillText(watts + " W", 14, 85);
}
