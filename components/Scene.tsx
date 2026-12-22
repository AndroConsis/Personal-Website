'use client';

import React, { Suspense, useState } from 'react';
import { Canvas } from '@react-three/fiber';
import { OrbitControls, Stars, PerspectiveCamera, Environment, MeshWobbleMaterial } from '@react-three/drei';
import { motion, AnimatePresence } from 'motion/react';
import EvidenceItem from './EvidenceItem';
import Terminal from './Terminal';
import SystemLog from './SystemLog';
import CommandTerminal from './CommandTerminal';
import { DATA } from '@/lib/archive-data';

export default function Scene() {
  const [activeId, setActiveId] = useState<string | null>(null);
  const [clickData, setClickData] = useState({ count: 0, lastX: 0, lastY: 0 });
  const [destructState, setDestructState] = useState<'stable' | 'warning' | 'blast' | 'destroyed'>('stable');

  const handleItemClick = (id: string) => {
    if (destructState === 'destroyed') return;
    setActiveId(id);
  };

  const handleGlobalClick = (e: React.MouseEvent) => {
    if (destructState === 'destroyed' || destructState === 'blast') return;

    const { clientX, clientY } = e;
    const dist = Math.sqrt(Math.pow(clientX - clickData.lastX, 2) + Math.pow(clientY - clickData.lastY, 2));

    if (dist < 30) {
      const newCount = clickData.count + 1;
      if (newCount >= 4) {
        triggerSelfDestruct();
      } else if (newCount === 3) {
        setDestructState('warning');
      }
      setClickData({ count: newCount, lastX: clientX, lastY: clientY });
    } else {
      setClickData({ count: 1, lastX: clientX, lastY: clientY });
      if (destructState === 'warning') setDestructState('stable');
    }
  };

  const triggerSelfDestruct = () => {
    setDestructState('blast');
    setActiveId(null);
    setTimeout(() => {
      setDestructState('destroyed');
    }, 2000);
  };

  return (
    <div 
      className="w-full h-screen relative bg-[#050505] cursor-crosshair"
      onClick={handleGlobalClick}
    >
      <Canvas shadows>
        <PerspectiveCamera makeDefault position={[0, 0, 10]} fov={50} />
        <OrbitControls 
          enablePan={false} 
          enableZoom={true} 
          maxDistance={15} 
          minDistance={5}
          autoRotate={destructState === 'stable'}
          autoRotateSpeed={0.5}
        />
        
        <ambientLight intensity={destructState === 'destroyed' ? 0.01 : 0.2} />
        <pointLight position={[10, 10, 10]} intensity={destructState === 'blast' ? 5 : 1} />
        
        <Stars radius={100} depth={50} count={destructState === 'destroyed' ? 100 : 5000} factor={4} saturation={0} fade speed={1} />
        
        <Suspense fallback={null}>
          <AnimatePresence>
            {destructState !== 'destroyed' && (
              <group>
                <group position={[0, 0, 0]}>
                  <EvidenceItem 
                    id="summary" 
                    title="PROFILE" 
                    position={[-3, 2, 0]} 
                    onClick={handleItemClick} 
                    type="sphere"
                    color={destructState === 'warning' ? '#ff0000' : "#00ff41"}
                  />
                  <EvidenceItem 
                    id="skills" 
                    title="ARSENAL" 
                    position={[3, 2, 0]} 
                    onClick={handleItemClick} 
                    type="box"
                    color={destructState === 'warning' ? '#ff0000' : "#00ff41"}
                  />
                  <EvidenceItem 
                    id="experience" 
                    title="HISTORY" 
                    position={[-3, -2, 0]} 
                    onClick={handleItemClick} 
                    type="torus"
                    color={destructState === 'warning' ? '#ff0000' : "#00ff41"}
                  />
                  <EvidenceItem 
                    id="projects" 
                    title="PROJECTS" 
                    position={[3, -2, 0]} 
                    onClick={handleItemClick} 
                    type="box"
                    color={destructState === 'warning' ? '#ff0000' : "#00ff41"}
                  />
                  <EvidenceItem 
                    id="github" 
                    title="GITHUB_INTEL" 
                    position={[0, -4, 0]} 
                    onClick={handleItemClick} 
                    type="sphere"
                    color={destructState === 'warning' ? '#ff0000' : "#00ff41"}
                  />
                  <EvidenceItem 
                    id="credentials" 
                    title="CREDENTIALS" 
                    position={[0, 4, 0]} 
                    onClick={handleItemClick} 
                    type="torus"
                    color={destructState === 'warning' ? '#ff0000' : "#00ff41"}
                  />
                  <EvidenceItem 
                    id="contact" 
                    title="COMMUNICATION" 
                    position={[0, 0, 3]} 
                    onClick={handleItemClick} 
                    type="sphere"
                    color={destructState === 'warning' ? '#ff0000' : "#00ff41"}
                  />
                </group>
                
                {/* Central Core */}
                <mesh position={[0, 0, 0]}>
                  <sphereGeometry args={[1.5, 64, 64]} />
                  <MeshWobbleMaterial 
                    color={destructState === 'warning' ? '#ff0000' : "#00ff41"} 
                    factor={destructState === 'warning' ? 2 : 0.5} 
                    speed={destructState === 'warning' ? 5 : 1} 
                    wireframe 
                    opacity={0.3} 
                    transparent 
                  />
                </mesh>
              </group>
            )}
          </AnimatePresence>
        </Suspense>

        <Environment preset="night" />
        <fog attach="fog" args={['#050505', 5, 20]} />
      </Canvas>

      {/* UI Overlays */}
      <div className="absolute top-8 left-8 z-10 pointer-events-none">
        <div 
          className={`text-4xl font-mono font-bold tracking-tighter glitch-text ${destructState === 'warning' || destructState === 'blast' ? 'text-red-500' : 'text-emerald-500'}`} 
          data-text={destructState === 'destroyed' ? 'SYSTEM_OFFLINE' : destructState === 'warning' ? 'CRITICAL_BREACH' : 'ARCHIVE_ACCESS'}
        >
          {destructState === 'destroyed' ? 'SYSTEM_OFFLINE' : destructState === 'warning' ? 'CRITICAL_BREACH' : 'ARCHIVE_ACCESS'}
        </div>
        <p className={`text-xs font-mono mt-2 ${destructState === 'warning' || destructState === 'blast' ? 'text-red-500/50' : 'text-emerald-500/50'}`}>
          {destructState === 'destroyed' ? 'DATA_PURGED' : `SUBJECT: ANDROCONSIS // STATUS: ${destructState === 'warning' ? 'SELF_DESTRUCT_INITIATED' : 'CLASSIFIED'}`}
        </p>
      </div>

      <AnimatePresence>
        {destructState === 'warning' && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="absolute inset-0 z-50 pointer-events-none flex items-center justify-center bg-red-500/10"
          >
            <div className="text-red-500 font-mono text-2xl animate-pulse border-2 border-red-500 p-4 bg-black/80">
              WARNING: REPEATED UNAUTHORIZED ATTEMPTS DETECTED. <br/>
              INITIATING SYSTEM PURGE IN 3... 2... 1...
            </div>
          </motion.div>
        )}
        
        {destructState === 'blast' && (
          <motion.div
            initial={{ opacity: 0, scale: 0 }}
            animate={{ opacity: 1, scale: 10 }}
            transition={{ duration: 0.5 }}
            className="absolute inset-0 z-[100] pointer-events-none flex items-center justify-center"
          >
            <div className="w-20 h-20 bg-white rounded-full blur-3xl" />
          </motion.div>
        )}

        {destructState === 'destroyed' && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="absolute inset-0 z-50 flex items-center justify-center bg-black"
          >
            <div className="text-emerald-500/20 font-mono text-sm space-y-2 text-center">
              <p>NO DATA FOUND</p>
              <p className="text-[10px]">CONNECTION TERMINATED BY HOST</p>
              <button 
                onClick={() => window.location.reload()}
                className="mt-4 px-4 py-2 border border-emerald-500/20 hover:bg-emerald-500/10 transition-colors pointer-events-auto"
              >
                RE-ESTABLISH CONNECTION
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      <div className="absolute bottom-8 right-8 z-10 text-right pointer-events-none">
        <p className="text-[10px] font-mono text-emerald-500/30 uppercase leading-tight">
          Neural Link: {destructState === 'destroyed' ? 'LOST' : 'ESTABLISHED'}<br />
          Decryption Engine: {destructState === 'destroyed' ? 'OFFLINE' : 'ACTIVE'}<br />
          Location: [REDACTED]
        </p>
      </div>

      <SystemLog />

      <CommandTerminal onNodeOpen={handleItemClick} />

      <Terminal
        isOpen={!!activeId} 
        onClose={() => setActiveId(null)} 
        title={activeId ? DATA[activeId as keyof typeof DATA].title : ''}
        content={activeId ? DATA[activeId as keyof typeof DATA].content : ''}
      />

      {/* Hint */}
      {destructState === 'stable' && !activeId && (
        <motion.div 
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 2 }}
          className="absolute bottom-12 left-1/2 -translate-x-1/2 z-10 text-center pointer-events-none"
        >
          <p className="text-xs font-mono text-emerald-500/40 animate-pulse">
            INTERACT WITH DATA NODES TO EXTRACT INFORMATION
          </p>
        </motion.div>
      )}
    </div>
  );
}
