import { useEffect, useRef, useState } from 'react';

function compileShader(gl, type, source) {
  const shader = gl.createShader(type);
  gl.shaderSource(shader, source);
  gl.compileShader(shader);

  if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) {
    const error = gl.getShaderInfoLog(shader);
    gl.deleteShader(shader);
    throw new Error(error || 'Shader compile failed');
  }

  return shader;
}

function createProgram(gl, vertexSource, fragmentSource) {
  const vertexShader = compileShader(gl, gl.VERTEX_SHADER, vertexSource);
  const fragmentShader = compileShader(gl, gl.FRAGMENT_SHADER, fragmentSource);

  const program = gl.createProgram();
  gl.attachShader(program, vertexShader);
  gl.attachShader(program, fragmentShader);
  gl.linkProgram(program);

  gl.deleteShader(vertexShader);
  gl.deleteShader(fragmentShader);

  if (!gl.getProgramParameter(program, gl.LINK_STATUS)) {
    const error = gl.getProgramInfoLog(program);
    gl.deleteProgram(program);
    throw new Error(error || 'Program link failed');
  }

  return program;
}

function toClipSpace(canvas, x, y) {
  return {
    x: (x / canvas.width) * 2 - 1,
    y: 1 - (y / canvas.height) * 2,
  };
}

function addRect(vertices, colors, canvas, x, y, w, h, color) {
  const p1 = toClipSpace(canvas, x, y);
  const p2 = toClipSpace(canvas, x + w, y);
  const p3 = toClipSpace(canvas, x, y + h);
  const p4 = toClipSpace(canvas, x + w, y + h);

  vertices.push(
    p1.x, p1.y,
    p2.x, p2.y,
    p3.x, p3.y,
    p2.x, p2.y,
    p4.x, p4.y,
    p3.x, p3.y
  );

  for (let i = 0; i < 6; i += 1) {
    colors.push(color[0], color[1], color[2], color[3]);
  }
}

export default function WebGLAvatar({ mouthOpen = 0, isTalking = false, className, onUnavailable }) {
  const canvasRef = useRef(null);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return undefined;

    const gl = canvas.getContext('webgl', { alpha: true, antialias: true });
    if (!gl) {
      if (onUnavailable) onUnavailable();
      return undefined;
    }

    let animationFrame = null;

    const vertexSource = `
      attribute vec2 a_position;
      attribute vec4 a_color;
      varying vec4 v_color;

      void main() {
        gl_Position = vec4(a_position, 0.0, 1.0);
        v_color = a_color;
      }
    `;

    const fragmentSource = `
      precision mediump float;
      varying vec4 v_color;

      void main() {
        gl_FragColor = v_color;
      }
    `;

    let program;
    try {
      program = createProgram(gl, vertexSource, fragmentSource);
    } catch {
      if (onUnavailable) onUnavailable();
      return undefined;
    }

    const positionLoc = gl.getAttribLocation(program, 'a_position');
    const colorLoc = gl.getAttribLocation(program, 'a_color');

    const positionBuffer = gl.createBuffer();
    const colorBuffer = gl.createBuffer();

    const draw = (talking, open) => {
      const width = canvas.clientWidth;
      const height = canvas.clientHeight;

      canvas.width = width;
      canvas.height = height;
      gl.viewport(0, 0, width, height);

      gl.clearColor(0.05, 0.11, 0.17, 1.0);
      gl.clear(gl.COLOR_BUFFER_BIT);

      const vertices = [];
      const colors = [];

      // stage gradient blocks
      addRect(vertices, colors, canvas, 0, 0, width, height * 0.55, [0.08, 0.2, 0.3, 1]);
      addRect(vertices, colors, canvas, 0, height * 0.55, width, height * 0.45, [0.04, 0.09, 0.14, 1]);

      const headX = width * 0.32;
      const headY = height * 0.2;
      const headW = width * 0.36;
      const headH = height * 0.54;

      // head and hair
      addRect(vertices, colors, canvas, headX, headY, headW, headH, [0.93, 0.75, 0.58, 1]);
      addRect(vertices, colors, canvas, headX, headY - headH * 0.08, headW, headH * 0.25, [0.18, 0.14, 0.12, 1]);

      // eyes
      addRect(vertices, colors, canvas, headX + headW * 0.2, headY + headH * 0.34, headW * 0.14, headH * 0.05, [0.1, 0.12, 0.16, 1]);
      addRect(vertices, colors, canvas, headX + headW * 0.66, headY + headH * 0.34, headW * 0.14, headH * 0.05, [0.1, 0.12, 0.16, 1]);

      // jaw block moves with amplitude
      const clampedOpen = Math.max(0, Math.min(1, open));
      const jawDrop = clampedOpen * headH * 0.12;
      const subtleTalk = talking ? 0.004 : 0;

      const jawY = headY + headH * 0.62 + jawDrop;
      addRect(vertices, colors, canvas, headX + headW * 0.2, jawY, headW * 0.6, headH * 0.2, [0.9, 0.7, 0.53, 1]);

      // mouth scales with amplitude
      const mouthH = headH * (0.03 + clampedOpen * 0.13 + subtleTalk);
      addRect(vertices, colors, canvas, headX + headW * 0.35, jawY + headH * 0.08, headW * 0.3, mouthH, [0.24, 0.04, 0.06, 1]);

      gl.useProgram(program);

      gl.bindBuffer(gl.ARRAY_BUFFER, positionBuffer);
      gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(vertices), gl.STATIC_DRAW);
      gl.enableVertexAttribArray(positionLoc);
      gl.vertexAttribPointer(positionLoc, 2, gl.FLOAT, false, 0, 0);

      gl.bindBuffer(gl.ARRAY_BUFFER, colorBuffer);
      gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(colors), gl.STATIC_DRAW);
      gl.enableVertexAttribArray(colorLoc);
      gl.vertexAttribPointer(colorLoc, 4, gl.FLOAT, false, 0, 0);

      gl.drawArrays(gl.TRIANGLES, 0, vertices.length / 2);
    };

    const animate = () => {
      draw(isTalking, mouthOpen);
      animationFrame = requestAnimationFrame(animate);
    };

    animationFrame = requestAnimationFrame(animate);
    setReady(true);

    return () => {
      if (animationFrame) cancelAnimationFrame(animationFrame);
      if (positionBuffer) gl.deleteBuffer(positionBuffer);
      if (colorBuffer) gl.deleteBuffer(colorBuffer);
      if (program) gl.deleteProgram(program);
    };
  }, [isTalking, mouthOpen, onUnavailable]);

  return (
    <div className={className}>
      <canvas
        ref={canvasRef}
        style={{ width: '100%', height: '100%', borderRadius: '14px', display: 'block' }}
      />
      {!ready && (
        <div
          style={{
            position: 'absolute',
            inset: 0,
            display: 'grid',
            placeItems: 'center',
            color: '#d7ebff',
            fontWeight: 600,
            background: 'rgba(5, 16, 27, 0.45)',
            borderRadius: '14px',
          }}
        >
          Initializing WebGL...
        </div>
      )}
    </div>
  );
}
