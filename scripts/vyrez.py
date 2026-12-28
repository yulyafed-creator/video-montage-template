"""Вырез переднего плана, чтобы большие буквы прятались за предмет: python scripts/vyrez.py фото.jpg вырез.png ["x,y x,y ..."]
Без точек контур ищет модель BiRefNet (.models/birefnet/lite.onnx), с точками - передний план внутри многоугольника (крыши, холмы)."""
import sys
import cv2, numpy as np
src, dst = sys.argv[1:3]; im = cv2.imread(src); h, w = im.shape[:2]
if len(sys.argv) > 3:
    m = np.zeros((h, w), np.uint8); cv2.fillPoly(m, [np.int32([[float(v) for v in p.split(",")] for p in sys.argv[3].split()])], 255); m = cv2.GaussianBlur(m, (0, 0), 1)
else:
    import onnxruntime as ort
    s = ort.InferenceSession(".models/birefnet/lite.onnx", providers=["CPUExecutionProvider"]); i = s.get_inputs()[0]
    x = (cv2.resize(im, (1024, 1024))[..., ::-1] / 255. - [.485, .456, .406]) / [.229, .224, .225]
    y = s.run(None, {i.name: x.transpose(2, 0, 1)[None].astype(np.float32)})[-1].squeeze()
    if y.min() < 0 or y.max() > 1: y = 1 / (1 + np.exp(-y))
    m = (np.clip(cv2.resize(y.astype(np.float32), (w, h), interpolation=cv2.INTER_CUBIC), 0, 1) * 255).astype(np.uint8)
cv2.imwrite(dst, np.dstack([im, m]))
