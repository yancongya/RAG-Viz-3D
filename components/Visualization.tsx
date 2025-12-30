
import React, { useRef, useMemo, useState, useEffect } from 'react';
import { Canvas, useFrame, useThree } from '@react-three/fiber';
import { OrbitControls, Html, Line, Stars, Float, PerspectiveCamera } from '@react-three/drei';
import * as THREE from 'three';
import { VectorNode, AppStep } from '../types';

// Fix for missing JSX types for Three.js elements
// Extending both global JSX and React.JSX to cover various TypeScript configurations
declare global {
  namespace JSX {
    interface IntrinsicElements {
      group: any;
      mesh: any;
      sphereGeometry: any;
      meshStandardMaterial: any;
      meshPhysicalMaterial: any;
      octahedronGeometry: any;
      pointLight: any;
      ambientLight: any;
      hemisphereLight: any;
      axesHelper: any;
      gridHelper: any;
      fog: any;
    }
  }
}

declare module 'react' {
  namespace JSX {
    interface IntrinsicElements {
      group: any;
      mesh: any;
      sphereGeometry: any;
      meshStandardMaterial: any;
      meshPhysicalMaterial: any;
      octahedronGeometry: any;
      pointLight: any;
      ambientLight: any;
      hemisphereLight: any;
      axesHelper: any;
      gridHelper: any;
      fog: any;
    }
  }
}

interface VisualizationProps {
  nodes: VectorNode[];
  step: AppStep;
  searchResults: VectorNode[];
  scanningNodeId?: string | null;
  selectedNodeId?: string | null;
  isProcessing?: boolean;
  queryPosition?: [number, number, number];
  similarityThreshold: number;
  onBackgroundClick?: () => void;
  onNodeDoubleClick?: (nodeId: string) => void;
  selectionVersion?: number;
  isDarkMode: boolean;
}

// --- Camera Controller Component ---
const CameraController: React.FC<{ 
    targetPosition?: THREE.Vector3;
    offset?: THREE.Vector3;
    trigger?: number;
}> = ({ targetPosition, offset, trigger }) => {
    const { camera, controls } = useThree();
    const isAnimating = useRef(false);
    const destinationCameraPos = useRef(new THREE.Vector3());
    const destinationTargetPos = useRef(new THREE.Vector3());
    
    // Default overview position
    const defaultCameraPos = useMemo(() => new THREE.Vector3(15, 12, 20), []);
    const defaultTarget = useMemo(() => new THREE.Vector3(0, 0, 0), []);

    useEffect(() => {
        isAnimating.current = true;
        if (targetPosition) {
            destinationTargetPos.current.copy(targetPosition);
            const appliedOffset = offset ? offset.clone() : new THREE.Vector3(4, 3, 6);
            destinationCameraPos.current.copy(targetPosition).add(appliedOffset);
        } else {
            destinationTargetPos.current.copy(defaultTarget);
            destinationCameraPos.current.copy(defaultCameraPos);
        }
    }, [targetPosition, offset, trigger, defaultCameraPos, defaultTarget]);

    useFrame((state, delta) => {
        if (!isAnimating.current) return;
        const step = 3 * delta; // Slightly smoother
        state.camera.position.lerp(destinationCameraPos.current, step);
        // @ts-ignore
        if (controls) {
            // @ts-ignore
            controls.target.lerp(destinationTargetPos.current, step);
            // @ts-ignore
            controls.update();
        }
        const distPos = state.camera.position.distanceTo(destinationCameraPos.current);
        // @ts-ignore
        const distTarget = controls ? controls.target.distanceTo(destinationTargetPos.current) : 0;
        if (distPos < 0.05 && distTarget < 0.05) {
            isAnimating.current = false;
        }
    });
    return null;
}

// Easing function for pop effect
function easeOutBack(x: number): number {
    const c1 = 1.70158;
    const c3 = c1 + 1;
    return 1 + c3 * Math.pow(x - 1, 3) + c1 * Math.pow(x - 1, 2);
}

const NodeMesh: React.FC<{
  index: number; // Added index for staggered animation
  node: VectorNode;
  isResult: boolean;
  isScanning: boolean;
  isSelected: boolean;
  score?: number;
  isActiveStep: boolean;
  threshold: number;
  onDoubleClick?: (id: string) => void;
  isDarkMode: boolean;
}> = ({ index, node, isResult, isScanning, isSelected, score, isActiveStep, threshold, onDoubleClick, isDarkMode }) => {
  const meshRef = useRef<THREE.Mesh>(null);
  const [hovered, setHovered] = useState(false);
  const mountTime = useRef(0);

  // Randomize float speed for organic feel
  const floatSpeed = useMemo(() => 1 + Math.random(), []); 
  const floatIntensity = useMemo(() => 0.2 + Math.random() * 0.3, []);

  const isBelowThreshold = isResult && (score || 0) < threshold;
  const isRelevant = isResult && !isBelowThreshold;

  useFrame((state) => {
    if (!meshRef.current) return;
    
    // Initialize mount time on first frame
    if (mountTime.current === 0) mountTime.current = state.clock.getElapsedTime();

    const time = state.clock.getElapsedTime();
    
    // --- Entrance Animation Logic ---
    const appearDelay = index * 0.05; // 50ms delay per node
    const age = time - mountTime.current;
    
    let appearanceScale = 0;
    if (age > appearDelay) {
        // Animation duration 0.6s
        const t = Math.min(1, (age - appearDelay) / 0.6);
        appearanceScale = easeOutBack(t);
    }

    // --- Interaction Scale Logic ---
    let targetBaseScale = hovered ? 1.8 : 1.0; 
    
    if (isActiveStep && !isScanning && !isRelevant && isResult && !isSelected) {
        targetBaseScale = 0.4; 
    }
    
    if (isScanning) {
        targetBaseScale = 2.2 + Math.sin(time * 20) * 0.3;
        meshRef.current.rotation.y += 0.1;
    } else if (isSelected) {
        targetBaseScale = 2.0 + Math.sin(time * 3) * 0.2;
        meshRef.current.rotation.y += 0.02;
    } else if (isRelevant) {
      targetBaseScale = 1.4 + Math.sin(time * 3) * 0.2;
    } 
    
    // Combine entrance scale with interaction scale
    const finalScale = targetBaseScale * appearanceScale;

    meshRef.current.scale.lerp(new THREE.Vector3(finalScale, finalScale, finalScale), 0.1);
  });

  const color = useMemo(() => {
    if (isScanning) return new THREE.Color('#ffaa00'); 
    if (isSelected) return isDarkMode ? new THREE.Color('#ffffff') : new THREE.Color('#333333');
    
    if (isResult) {
        if (isBelowThreshold) {
            return isDarkMode ? new THREE.Color('#2a2a3e') : new THREE.Color('#cbd5e1'); 
        }
        const s = score || 0;
        // Gradient from Blue (low score) to Green (high score)
        return new THREE.Color().setHSL(0.3 + (s * 0.1), 0.9, 0.6); 
    }
    return isDarkMode ? new THREE.Color('#00f0ff') : new THREE.Color('#0ea5e9');
  }, [isResult, score, isScanning, isBelowThreshold, isSelected, isDarkMode]);

  const emissiveIntensity = useMemo(() => {
      if (isScanning) return 3.0;
      if (isSelected) return 2.0;
      if (isRelevant) return 1.5;
      if (isBelowThreshold) return 0.2;
      // Much brighter base state for 3D feel
      return isDarkMode ? 0.8 : 0.4; 
  }, [isScanning, isRelevant, isBelowThreshold, isSelected, isDarkMode]);

  return (
    <Float speed={floatSpeed} rotationIntensity={0.5} floatIntensity={floatIntensity}>
      <group position={new THREE.Vector3(...node.position)}>
        <mesh
          ref={meshRef}
          onPointerOver={(e) => { e.stopPropagation(); setHovered(true); document.body.style.cursor = 'pointer'; }}
          onPointerOut={(e) => { e.stopPropagation(); setHovered(false); document.body.style.cursor = 'default'; }}
          onDoubleClick={(e) => {
              e.stopPropagation();
              if (onDoubleClick) onDoubleClick(node.id);
          }}
          scale={[0, 0, 0]} // Start at scale 0
        >
          <sphereGeometry args={[0.5, 32, 32]} />
          {/* Use MeshPhysicalMaterial for glass/shiny look */}
          <meshPhysicalMaterial
            color={color}
            emissive={color} 
            emissiveIntensity={emissiveIntensity}
            roughness={0.1}   // Very smooth
            metalness={0.1}   // Slightly metallic
            clearcoat={1.0}   // Car paint / glass layer
            clearcoatRoughness={0.1}
            transmission={0}  // Opaque but shiny
            toneMapped={false}
          />
        </mesh>
        
        {(hovered || isScanning || isSelected || (isRelevant && (score || 0) > threshold)) && (
          <Html distanceFactor={12} zIndexRange={[100, 0]}>
            <div className={`backdrop-blur-md border px-3 py-2 rounded-lg text-xs min-w-[120px] max-w-[200px] pointer-events-none select-none z-50 transition-all duration-200 shadow-2xl
              ${isScanning ? 'bg-orange-900/90 border-orange-500 text-orange-100 scale-110' : ''}
              ${isSelected ? (isDarkMode ? 'bg-white/95 border-white text-black' : 'bg-black/95 border-black text-white') + ' scale-110' : ''}
              ${!isScanning && !isSelected ? (isDarkMode ? 'bg-slate-900/80 border-cyan-500/50 text-cyan-50 shadow-[0_0_15px_rgba(0,240,255,0.3)]' : 'bg-white/90 border-sky-500/50 text-slate-800 shadow-sky-500/20') : ''}
            `}>
              {isScanning && <div className="font-bold text-orange-400 mb-1 animate-pulse uppercase tracking-wider text-[10px]">Scanning...</div>}
              {isSelected && <div className={`font-bold mb-1 uppercase tracking-wider text-[10px] ${isDarkMode ? 'text-black' : 'text-white'}`}>Selected</div>}
              {isResult && !isScanning && !isSelected && <div className="font-bold text-green-500 mb-1">Match: {((score || 0) * 100).toFixed(0)}%</div>}
              <div className="line-clamp-3 leading-relaxed">
                {node.text}
              </div>
            </div>
          </Html>
        )}
      </group>
    </Float>
  );
};

const QueryNode: React.FC<{ position: [number, number, number] }> = ({ position }) => {
    return (
        <Float speed={5} rotationIntensity={1} floatIntensity={1}>
            <group position={new THREE.Vector3(...position)}>
                <mesh>
                    <octahedronGeometry args={[1.2, 0]} />
                    <meshStandardMaterial 
                        color="#ff0055" 
                        emissive="#ff0055" 
                        emissiveIntensity={4} 
                        toneMapped={false} 
                        roughness={0.2}
                    />
                </mesh>
                <pointLight color="#ff0055" intensity={3} distance={15} decay={2} />
                <Html distanceFactor={15} zIndexRange={[100, 0]} position={[0, 1.5, 0]}>
                    <div className="bg-red-500/90 backdrop-blur text-white text-xs px-3 py-1 rounded-full border border-red-300 shadow-[0_0_15px_rgba(255,0,85,0.5)] whitespace-nowrap font-bold">
                        QUERY VECTOR
                    </div>
                </Html>
            </group>
        </Float>
    )
}

const Connections: React.FC<{ queryPos?: [number, number, number], searchResults: VectorNode[], threshold: number, isDarkMode: boolean }> = ({ queryPos, searchResults, threshold, isDarkMode }) => {
    if (!queryPos || searchResults.length === 0) return null;
    
    const validNodes = searchResults.filter(n => (n.score || 0) >= threshold);
    const start = new THREE.Vector3(...queryPos);

    return (
        <group>
             {validNodes.map((node, i) => (
                 <Line
                    key={i}
                    points={[start, new THREE.Vector3(...node.position)]}
                    color={isDarkMode ? "#00ff9d" : "#059669"}
                    opacity={isDarkMode ? 0.3 : 0.2}
                    transparent
                    lineWidth={1}
                 />
             ))}
        </group>
    )
}

const ScanningBeam: React.FC<{ origin?: [number, number, number], targetNode: VectorNode | undefined }> = ({ origin, targetNode }) => {
    const materialRef = useRef<THREE.LineBasicMaterial>(null);
    useFrame((state) => {
        if (materialRef.current) {
            materialRef.current.opacity = 0.5 + Math.random() * 0.5;
        }
    });
    if (!targetNode || !origin) return null;
    
    return (
        <Line
            points={[new THREE.Vector3(...origin), new THREE.Vector3(...targetNode.position)]}
            color="#ffaa00"
            lineWidth={2}
            transparent
            ref={materialRef}
        />
    )
}


const SceneContent: React.FC<VisualizationProps> = ({ nodes, step, searchResults, scanningNodeId, selectedNodeId, isProcessing, queryPosition, similarityThreshold, onNodeDoubleClick, selectionVersion, isDarkMode }) => {
  const { scene } = useThree();

  // Set scene background and fog to match the UI background for seamless depth
  useEffect(() => {
    const color = isDarkMode ? '#0a0a1f' : '#f8fafc'; // Matches cyber-900 or gray-50
    scene.background = new THREE.Color(color);
    scene.fog = new THREE.FogExp2(color, isDarkMode ? 0.035 : 0.025);
  }, [isDarkMode, scene]);

  const activeScanningNode = useMemo(() => 
    nodes.find(n => n.id === scanningNodeId), 
  [nodes, scanningNodeId]);

  const { cameraTarget, cameraOffset } = useMemo(() => {
      if (selectedNodeId) {
          const node = nodes.find(n => n.id === selectedNodeId);
          if (node) {
              return {
                  cameraTarget: new THREE.Vector3(...node.position),
                  cameraOffset: new THREE.Vector3(5, 4, 8) 
              };
          }
      }
      if (step === AppStep.SEARCH && isProcessing && queryPosition) {
          return {
              cameraTarget: new THREE.Vector3(...queryPosition),
              cameraOffset: new THREE.Vector3(0, 8, 30)
          };
      }
      return { cameraTarget: undefined, cameraOffset: undefined };
  }, [selectedNodeId, step, isProcessing, queryPosition, nodes]);

  return (
    <>
      <CameraController targetPosition={cameraTarget} offset={cameraOffset} trigger={selectionVersion} />

      {/* --- Lighting Setup for 3D Feel --- */}
      {/* 1. Global Fill Light */}
      <ambientLight intensity={isDarkMode ? 0.4 : 0.8} color={isDarkMode ? "#202040" : "#ffffff"} /> 
      
      {/* 2. Hemisphere Light (Sky vs Ground) - Adds shape definition */}
      <hemisphereLight 
        color={isDarkMode ? "#00f0ff" : "#38bdf8"} 
        groundColor={isDarkMode ? "#ff0055" : "#f472b6"} 
        intensity={isDarkMode ? 0.6 : 0.5} 
      />

      {/* 3. Key Lights */}
      <pointLight position={[30, 30, 30]} intensity={isDarkMode ? 1.5 : 1} color="#ffffff" distance={200} />
      <pointLight position={[-30, -10, -10]} intensity={isDarkMode ? 1 : 0.8} color={isDarkMode ? "#ff00aa" : "#a855f7"} distance={200} />

      {/* 4. Subtle Grid for Spatial Reference */}
      <gridHelper 
        args={[100, 50, isDarkMode ? 0x333333 : 0xdddddd, isDarkMode ? 0x111111 : 0xeeeeee]} 
        position={[0, -15, 0]} 
      />

      {/* Background Stars (Dark Mode Only) */}
      {isDarkMode && <Stars radius={120} depth={60} count={6000} factor={5} saturation={0.8} fade speed={0.5} />}

      {queryPosition && (step === AppStep.SEARCH || step === AppStep.RESULT) && (
          <QueryNode position={queryPosition} />
      )}

      <Connections 
        queryPos={queryPosition} 
        searchResults={step === AppStep.RESULT ? searchResults : []} 
        threshold={similarityThreshold}
        isDarkMode={isDarkMode}
      />
      
      <ScanningBeam origin={queryPosition} targetNode={activeScanningNode} />

      {nodes.map((node, index) => {
          let isResult = false;
          let score = 0;

          if (step === AppStep.RESULT) {
              const res = searchResults.find(r => r.id === node.id);
              if (res) {
                  isResult = true;
                  score = res.score || 0;
              }
          }

          return (
            <NodeMesh
                key={node.id}
                index={index}
                node={node}
                isResult={isResult}
                isScanning={node.id === scanningNodeId}
                isSelected={node.id === selectedNodeId}
                score={score}
                isActiveStep={step >= AppStep.VISUALIZATION}
                threshold={similarityThreshold}
                onDoubleClick={onNodeDoubleClick}
                isDarkMode={isDarkMode}
            />
          );
      })}
      
      <OrbitControls 
        makeDefault 
        autoRotate={step === AppStep.VISUALIZATION || (step === AppStep.SEARCH && !scanningNodeId && !selectedNodeId)} 
        autoRotateSpeed={0.8}
        enablePan={true}
        enableZoom={true}
        maxDistance={60}
        minDistance={2}
        enableDamping
        dampingFactor={0.05}
      />
    </>
  );
};

export const Visualization: React.FC<VisualizationProps> = (props) => {
  return (
    // Note: Background color is now handled inside SceneContent via scene.background to sync with fog
    <div className={`w-full h-full absolute inset-0 z-0`}>
      <Canvas 
        camera={{ position: [15, 12, 20], fov: 45 }} // Reduced FOV slightly for more cinematic look
        dpr={[1, 2]} 
        gl={{ 
            toneMapping: THREE.ReinhardToneMapping, 
            toneMappingExposure: props.isDarkMode ? 1.8 : 1.5, // Brighter exposure
            antialias: true 
        }}
        onPointerMissed={() => props.onBackgroundClick && props.onBackgroundClick()}
      >
        <SceneContent {...props} />
      </Canvas>
    </div>
  );
};
