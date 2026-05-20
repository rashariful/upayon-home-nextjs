import React from "react";

const shimmer = `
  @keyframes shimmer {
    0% { background-position: -600px 0; }
    100% { background-position: 600px 0; }
  }
`;

const skStyle: React.CSSProperties = {
  background: "linear-gradient(90deg, #f0f0f0 25%, #e0e0e0 50%, #f0f0f0 75%)",
  backgroundSize: "600px 100%",
  animation: "shimmer 1.4s infinite linear",
  borderRadius: "6px",
};

interface SkProps {
  width?: string | number;
  height?: string | number;
  radius?: string | number;
  delay?: string;
  style?: React.CSSProperties;
}

const Sk: React.FC<SkProps> = ({
  width = "100%",
  height = 14,
  radius = 6,
  delay = "0s",
  style = {},
}) => (
  <div
    style={{
      ...skStyle,
      width,
      height,
      borderRadius: radius,
      animationDelay: delay,
      flexShrink: 0,
      ...style,
    }}
  />
);

const SkProductCard: React.FC<{ delay?: string }> = ({ delay = "0s" }) => (
  <div style={{ border: "1px solid #eee", borderRadius: 10, overflow: "hidden", background: "#fff" }}>
    <Sk width="100%" height={160} radius={0} delay={delay} />
    <div style={{ padding: 10, display: "flex", flexDirection: "column", gap: 6 }}>
      <Sk width="90%" height={12} delay={delay} />
      <Sk width="65%" height={12} delay={delay} />
      <div style={{ display: "flex", alignItems: "center", gap: 6, marginTop: 2 }}>
        <Sk width={12} height={12} radius="50%" delay={delay} />
        <Sk width={12} height={12} radius="50%" delay={delay} />
        <Sk width={12} height={12} radius="50%" delay={delay} />
        <Sk width={50} height={11} delay={delay} />
      </div>
      <Sk width={80} height={18} delay={delay} style={{ marginTop: 4 }} />
    </div>
  </div>
);

const SkSection: React.FC<{ cols?: number; sectionDelay?: string }> = ({
  cols = 4,
  sectionDelay = "0s",
}) => (
  <div style={{ background: "#fff", padding: "12px 16px", marginBottom: 8 }}>
    <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 14 }}>
      <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
        <Sk width={20} height={20} radius={4} delay={sectionDelay} />
        <Sk width={130} height={18} delay={sectionDelay} />
      </div>
      <Sk width={60} height={13} delay={sectionDelay} />
    </div>
    <div style={{ display: "grid", gridTemplateColumns: `repeat(${cols}, 1fr)`, gap: 12 }}>
      {Array.from({ length: cols }).map((_, i) => (
        <SkProductCard key={i} delay={`${parseFloat(sectionDelay) + i * 0.08}s`} />
      ))}
    </div>
  </div>
);

const HomePageSkeleton: React.FC = () => {
  return (
    <>
      <style>{shimmer}</style>
      <div style={{ background: "#f5f5f5", width: "100%" }}>

        {/* Hero Section */}
        <div style={{ display: "flex", gap: 10, padding: "12px 16px", background: "#fff", marginBottom: 8 }}>

          {/* Sidebar */}
          <div style={{ width: 200, flexShrink: 0 }}>
            <Sk width="100%" height={38} radius={6} style={{ marginBottom: 8, opacity: 0.4 }} />
            {Array.from({ length: 7 }).map((_, i) => (
              <div key={i} style={{ display: "flex", alignItems: "center", gap: 8, padding: "6px 0" }}>
                <Sk width={24} height={24} radius={4} delay={`${i * 0.07}s`} />
                <Sk width={80 + i * 8} height={12} delay={`${i * 0.07}s`} />
              </div>
            ))}
          </div>

          {/* Main Banner */}
          <div style={{ flex: 1, display: "flex", flexDirection: "column", gap: 8 }}>
            <Sk width="100%" height={200} radius={10} />
            <div style={{ display: "flex", justifyContent: "center", gap: 5 }}>
              {[0, 1, 2, 3].map((i) => (
                <Sk key={i} width={i === 0 ? 20 : 8} height={6} radius={3} delay={`${i * 0.1}s`} />
              ))}
            </div>
          </div>

          {/* Side Banners */}
          <div style={{ width: 160, flexShrink: 0, display: "flex", flexDirection: "column", gap: 8 }}>
            <Sk width="100%" height={95} radius={8} />
            <Sk width="100%" height={95} radius={8} delay="0.1s" />
          </div>
        </div>

        {/* Shop by Category */}
        <div style={{ background: "#fff", padding: "12px 16px", marginBottom: 8 }}>
          <Sk width={80} height={11} style={{ marginBottom: 4 }} />
          <Sk width={160} height={18} style={{ marginBottom: 14 }} />
          <div style={{ display: "grid", gridTemplateColumns: "repeat(8, 1fr)", gap: 10 }}>
            {Array.from({ length: 8 }).map((_, i) => (
              <div key={i} style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 6 }}>
                <Sk width={52} height={52} radius="50%" delay={`${i * 0.06}s`} />
                <Sk width={48} height={10} delay={`${i * 0.06}s`} />
              </div>
            ))}
          </div>
        </div>

        {/* New Arrivals */}
        <SkSection cols={4} sectionDelay="0s" />

        {/* Flash Sale */}
        <div style={{ background: "#fff8f6", border: "1px solid #ffe0d6", borderRadius: 10, margin: "0 16px 8px", padding: "14px 16px" }}>
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 12 }}>
            <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
              <Sk width={20} height={20} radius={4} />
              <Sk width={100} height={18} />
            </div>
            <div style={{ display: "flex", gap: 6 }}>
              {[0, 1, 2, 3].map((i) => (
                <Sk key={i} width={52} height={52} radius={8} delay={`${i * 0.08}s`} />
              ))}
            </div>
            <Sk width={60} height={13} />
          </div>
          <div style={{ display: "grid", gridTemplateColumns: "repeat(6, 1fr)", gap: 10 }}>
            {Array.from({ length: 6 }).map((_, i) => (
              <div key={i} style={{ borderRadius: 8, overflow: "hidden" }}>
                <Sk width="100%" height={90} radius={0} delay={`${i * 0.06}s`} />
                <Sk width="80%" height={10} delay={`${i * 0.06}s`} style={{ margin: "4px auto 0" }} />
                <Sk width="60%" height={10} delay={`${i * 0.06}s`} style={{ margin: "4px auto 0" }} />
              </div>
            ))}
          </div>
        </div>

        {/* Trending Now */}
        <SkSection cols={1} sectionDelay="0.1s" />

        {/* Hot Deals */}
        <div style={{ background: "#fff", padding: "12px 16px", marginBottom: 8 }}>
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 14 }}>
            <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
              <Sk width={20} height={20} radius={4} />
              <Sk width={100} height={18} />
            </div>
            <Sk width={60} height={13} />
          </div>
          <div style={{ display: "grid", gridTemplateColumns: "repeat(2, 1fr)", gap: 12 }}>
            <Sk width="100%" height={110} radius={10} />
            <Sk width="100%" height={110} radius={10} delay="0.1s" />
          </div>
        </div>

        {/* Featured Picks */}
        <SkSection cols={4} sectionDelay="0.2s" />

      </div>
    </>
  );
};

export default HomePageSkeleton;