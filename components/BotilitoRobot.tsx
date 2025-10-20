"use client";
import React from 'react';
import { cn } from '@/lib/utils';
import Image from 'next/image';

export type RobotStatus = 'idle' | 'processing' | 'success' | 'error' | 'facepalm';

interface BotilitoRobotProps {
  status?: RobotStatus;
  className?: string;
  isStatic?: boolean;
}

// Sub-components for different facial expressions
const FaceIdle = () => {
    const [eyeState, setEyeState] = React.useState(0);
    React.useEffect(() => {
        const interval = setInterval(() => setEyeState(s => (s + 1) % 3), 3000);
        return () => clearInterval(interval);
    }, []);
    return (
        <div className="absolute inset-0 flex flex-col items-center justify-center pt-6">
            {eyeState === 0 && <div className="flex gap-3 mb-2 animate-blink"><div className="w-4 h-4 bg-white rounded-full"/><div className="w-4 h-4 bg-white rounded-full"/></div>}
            {eyeState === 1 && <div className="flex gap-3 mb-2 animate-blink"><div className="w-5 h-3 bg-white rounded-full"/><div className="w-5 h-3 bg-white rounded-full"/></div>}
            {eyeState === 2 && <div className="flex gap-3 mb-2 animate-blink"><div className="w-3 h-5 bg-white rounded-full"/><div className="w-3 h-5 bg-white rounded-full"/></div>}
            <svg width="24" height="12" viewBox="0 0 24 12" className="mt-1"><path d="M 3 3 Q 12 10 21 3" stroke="white" strokeWidth="2.5" fill="none" strokeLinecap="round"/></svg>
        </div>
    );
};
const FaceProcessing = () => {
    const [eyeState, setEyeState] = React.useState(0);
    React.useEffect(() => {
        const interval = setInterval(() => setEyeState(s => (s + 1) % 3), 2500);
        return () => clearInterval(interval);
    }, []);
    return (
        <div className="absolute inset-0 flex flex-col items-center justify-center pt-6">
            {eyeState === 0 && <div className="flex gap-2 mb-2"><div className="w-2.5 h-2.5 bg-white rounded-full animate-dots-blink" style={{animationDelay:"0s"}}/><div className="w-2.5 h-2.5 bg-white rounded-full animate-dots-blink" style={{animationDelay:".2s"}}/><div className="w-2.5 h-2.5 bg-white rounded-full animate-dots-blink" style={{animationDelay:".4s"}}/></div>}
            {eyeState === 1 && <div className="flex gap-3 mb-2 animate-blink"><div className="w-1 h-4 bg-white rounded-full"/><div className="w-1 h-4 bg-white rounded-full"/></div>}
            {eyeState === 2 && <div className="flex gap-3 mb-2"><svg width="16" height="8" viewBox="0 0 16 8"><circle cx="8" cy="4" r="3" fill="white" className="animate-spin-slow"/></svg><svg width="16" height="8" viewBox="0 0 16 8"><circle cx="8" cy="4" r="3" fill="white" className="animate-spin-slow"/></svg></div>}
            <div className="w-6 h-0.5 bg-white rounded mt-2"/>
        </div>
    );
};
const FaceSuccess = () => {
    const [eyeState, setEyeState] = React.useState(0);
    React.useEffect(() => {
        const interval = setInterval(() => setEyeState(s => (s + 1) % 3), 2000);
        return () => clearInterval(interval);
    }, []);
    return (
        <div className="absolute inset-0 flex flex-col items-center justify-center pt-6 animate-glow">
            {eyeState === 0 && <div className="flex gap-3 mb-2"><svg width="16" height="16" viewBox="0 0 16 16"><circle cx="8" cy="8" r="6" fill="white" className="animate-pulse"/><circle cx="8" cy="8" r="3" fill="black"/></svg><svg width="16" height="16" viewBox="0 0 16 16"><circle cx="8" cy="8" r="6" fill="white" className="animate-pulse"/><circle cx="8" cy="8" r="3" fill="black"/></svg></div>}
            {eyeState === 1 && <div className="flex gap-3 mb-2"><svg width="16" height="16" viewBox="0 0 16 16"><circle cx="8" cy="8" r="7" fill="white"/></svg><svg width="16" height="16" viewBox="0 0 16 16"><circle cx="8" cy="8" r="7" fill="white"/></svg></div>}
            {eyeState === 2 && <div className="flex gap-3 mb-2 animate-blink"><svg width="16" height="10" viewBox="0 0 16 10"><path d="M 2 8 Q 8 2 14 8" stroke="white" strokeWidth="3" fill="none" strokeLinecap="round"/></svg><svg width="16" height="10" viewBox="0 0 16 10"><path d="M 2 8 Q 8 2 14 8" stroke="white" strokeWidth="3" fill="none" strokeLinecap="round"/></svg></div>}
            <svg width="28" height="14" viewBox="0 0 28 14" className="mt-1"><path d="M 3 3 Q 14 12 25 3" stroke="white" strokeWidth="2.5" fill="none" strokeLinecap="round"/></svg>
        </div>
    );
};
const FaceError = () => {
    const [eyeState, setEyeState] = React.useState(0);
    React.useEffect(() => {
        const interval = setInterval(() => setEyeState(s => (s + 1) % 3), 1500);
        return () => clearInterval(interval);
    }, []);
    return (
        <div className="absolute inset-0 flex flex-col items-center justify-center pt-6 animate-shake">
            {eyeState === 0 && <div className="flex gap-3 mb-2 animate-blink"><svg width="16" height="16" viewBox="0 0 16 16"><path d="M 2 2 L 14 14 M 14 2 L 2 14" stroke="white" strokeWidth="2.5" strokeLinecap="round"/></svg><svg width="16" height="16" viewBox="0 0 16 16"><path d="M 2 2 L 14 14 M 14 2 L 2 14" stroke="white" strokeWidth="2.5" strokeLinecap="round"/></svg></div>}
            {eyeState === 1 && <div className="flex gap-3 mb-2"><svg width="16" height="12" viewBox="0 0 16 12"><path d="M 14 2 L 2 10" stroke="white" strokeWidth="3" strokeLinecap="round"/></svg><svg width="16" height="12" viewBox="0 0 16 12"><path d="M 2 2 L 14 10" stroke="white" strokeWidth="3" strokeLinecap="round"/></svg></div>}
            {eyeState === 2 && <div className="flex gap-3 mb-2"><div className="w-1.5 h-4 bg-white"/><div className="w-1.5 h-4 bg-white"/></div>}
            <svg width="24" height="12" viewBox="0 0 24 12" className="mt-1"><path d="M 3 9 Q 12 3 21 9" stroke="white" strokeWidth="2.5" fill="none" strokeLinecap="round"/></svg>
        </div>
    );
};
const FaceFacepalm = () => {
    const [eyeState, setEyeState] = React.useState(0);
    React.useEffect(() => {
        const interval = setInterval(() => setEyeState(s => (s + 1) % 3), 3500);
        return () => clearInterval(interval);
    }, []);
    return (
        <div className="absolute inset-0 flex flex-col items-center justify-center pt-6">
            {eyeState === 0 && <div className="flex gap-3 mb-2 animate-blink-slow"><svg width="16" height="12" viewBox="0 0 16 12"><path d="M 2 8 Q 8 2 14 8" stroke="white" strokeWidth="2" fill="none" strokeLinecap="round"/></svg><svg width="16" height="12" viewBox="0 0 16 12"><path d="M 2 8 Q 8 2 14 8" stroke="white" strokeWidth="2" fill="none" strokeLinecap="round"/></svg></div>}
            {eyeState === 1 && <div className="flex gap-3 mb-2"><div className="w-5 h-1 bg-white rounded-full"/><div className="w-5 h-1 bg-white rounded-full"/></div>}
            {eyeState === 2 && <div className="flex gap-3 mb-2 animate-blink-slow"><svg width="12" height="12" viewBox="0 0 12 12"><circle cx="6" cy="6" r="2" fill="white"/></svg><svg width="12" height="12" viewBox="0 0 12 12"><circle cx="6" cy="6" r="2" fill="white"/></svg></div>}
            <svg width="20" height="12" viewBox="0 0 20 12" className="mt-1"><path d="M 3 8 Q 10 3 17 8" stroke="white" strokeWidth="2" fill="none" strokeLinecap="round"/></svg>
        </div>
    );
};


const BotilitoRobot = ({ status = 'idle', className, isStatic = false }: BotilitoRobotProps) => {
    const faceComponent = {
        processing: <FaceProcessing />,
        success: <FaceSuccess />,
        error: <FaceError />,
        facepalm: <FaceFacepalm />,
        idle: <FaceIdle />,
    }[status];

    const headTiltClass = {
        idle: "animate-head-bob",
        processing: "animate-head-tilt-curious",
        success: "animate-head-bounce",
        error: "animate-head-shake",
        facepalm: "animate-head-tilt-sad",
    }[status];

    const bodyImage = {
        idle: "/assets/body_come_on_1.png",
        processing: "/assets/body_wait.png",
        success: "/assets/body_come_on_2.png",
        error: "/assets/body_come_on_1.png",
        facepalm: "/assets/body_wait.png",
    }[status];

    const bodyAnimationClass = {
        idle: "animate-wave-body",
        processing: "animate-wave-body",
        success: "animate-float",
    }[status] || "";

  return (
    <div className={cn("relative inline-block", className)}>
      <style>{`@keyframes blink{0%,90%,100%{opacity:1}95%{opacity:.2}} @keyframes blink-slow{0%,85%,100%{opacity:1}90%{opacity:.3}} @keyframes spin-slow{from{transform:rotate(0)}to{transform:rotate(360deg)}} @keyframes head-bob{0%,100%{transform:translateY(0) rotate(0)}50%{transform:translateY(-4px) rotate(0)}} @keyframes head-tilt-curious{0%,100%{transform:rotate(-3deg)}50%{transform:rotate(3deg)}} @keyframes head-bounce{0%,100%{transform:translateY(0) scale(1)}50%{transform:translateY(-8px) scale(1.05)}} @keyframes head-shake{0%,100%{transform:rotate(0)}25%{transform:rotate(-5deg)}75%{transform:rotate(5deg)}} @keyframes head-tilt-sad{0%,100%{transform:rotate(0) translateY(0)}50%{transform:rotate(-8deg) translateY(2px)}} @keyframes wave-body{0%,100%{transform:translateY(0) rotate(0)}25%{transform:translateY(-3px) rotate(-1deg)}75%{transform:translateY(-3px) rotate(1deg)}} @keyframes glow-pulse{0%,100%{filter:drop-shadow(0 0 8px #ffc80099)}50%{filter:drop-shadow(0 0 20px #ffc800e6)}} @keyframes float-up-down{0%,100%{transform:translateY(0)}50%{transform:translateY(-8px)}} @keyframes shake{0%,100%{transform:translateX(0)}25%{transform:translateX(-3px)}75%{transform:translateX(3px)}} .animate-blink{animation:blink 4s ease-in-out infinite} .animate-blink-slow{animation:blink-slow 5s ease-in-out infinite} .animate-spin-slow{animation:spin-slow 2s linear infinite} .animate-head-bob{animation:head-bob 3s ease-in-out infinite} .animate-head-tilt-curious{animation:head-tilt-curious 2s ease-in-out infinite} .animate-head-bounce{animation:head-bounce 1.5s ease-in-out infinite} .animate-head-shake{animation:head-shake .5s ease-in-out infinite} .animate-head-tilt-sad{animation:head-tilt-sad 3s ease-in-out infinite} .animate-wave-body{animation:wave-body 3s ease-in-out infinite} .animate-glow{animation:glow-pulse 2s ease-in-out infinite} .animate-float{animation:float-up-down 3s ease-in-out infinite} .animate-shake{animation:shake .5s ease-in-out infinite}`}</style>
      <div className="relative flex flex-col items-center">
        <div className={cn("relative z-20 w-[100px] h-[130px]", !isStatic && headTiltClass)}>
          <Image src="/assets/blank_face.png" alt="Robot Head" fill sizes="100px" className="relative" priority />
          {faceComponent}
        </div>
        <div className={cn("relative -mt-[52px] w-[160px] h-[180px]", !isStatic && bodyAnimationClass)}>
          <Image src={bodyImage} alt="Robot Body" fill sizes="160px" className="relative" priority />
        </div>
      </div>
    </div>
  );
};
export default BotilitoRobot;
