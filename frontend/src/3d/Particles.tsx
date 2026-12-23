import { useMemo } from "react";

function Particles() {
  const positions = useMemo(() => {
    const points: number[] = [];

    for (let i = 0; i < 150; i++) {
      const x = Math.sin(i * 12.9898) * 0.5;
      const y = Math.cos(i * 78.233) * 0.5;
      const z = Math.sin(i * 37.719) * 0.5;

      points.push(x * 12, y * 8, z * 6);
    }

    return new Float32Array(points);
  }, []);

  return (
    <points>
      <bufferGeometry>
        <bufferAttribute
          attach="attributes-position"
          args={[positions, 3]}
        />
      </bufferGeometry>

      <pointsMaterial
        size={0.025}
        color="#ffffff"
        transparent
        opacity={0.35}
        sizeAttenuation
      />
    </points>
  );
}

export default Particles;