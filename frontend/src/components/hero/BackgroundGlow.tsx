function BackgroundGlow() {
    return (
      <>
        {/* Main ambient glow */}
        <div
          className="
            pointer-events-none
            absolute
            left-1/2
            top-1/3
            h-[500px]
            w-[500px]
            -translate-x-1/2
            rounded-full
            bg-purple-500/10
            blur-[120px]
          "
        />
  
        {/* Top glow */}
        <div
          className="
            pointer-events-none
            absolute
            left-1/2
            top-0
            h-[300px]
            w-[700px]
            -translate-x-1/2
            rounded-full
            bg-blue-500/5
            blur-[100px]
          "
        />
      </>
    );
  }
  
  export default BackgroundGlow;