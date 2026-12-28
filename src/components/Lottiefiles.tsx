"use client";
import React, { useEffect, useRef } from "react";

interface lottieProps {
  animationData: any;
  autoplay: boolean;
  loop: boolean;
  height: string | number;
  width: string | number;
}

const Lottiefiles = ({
  animationData,
  autoplay,
  loop,
  height,
  width,
}: lottieProps) => {
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    let anim: { destroy: () => void } | undefined;
    let cancelled = false;

    import("lottie-web").then((lottieModule) => {
      if (cancelled || !containerRef.current) return;
      const lottie = lottieModule.default || lottieModule;
      anim = lottie.loadAnimation({
        container: containerRef.current,
        renderer: "svg",
        loop: loop !== false,
        autoplay: autoplay !== false,
        animationData,
        rendererSettings: {
          preserveAspectRatio: "xMidYMid slice",
        },
      });
    });

    return () => {
      cancelled = true;
      anim?.destroy();
    };
  }, [animationData, autoplay, loop]);

  const toCssSize = (size: string | number) =>
    typeof size === "number" ? `${size}px` : size || "100%";

  return (
    <div
      ref={containerRef}
      style={{
        width: toCssSize(width),
        height: toCssSize(height),
        overflow: "hidden",
        margin: "0 auto",
        outline: "none",
      }}
    />
  );
};

export default Lottiefiles;
