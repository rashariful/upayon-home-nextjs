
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
  <div className="border rounded-2xl overflow-hidden bg-card">
    <Sk width="100%" height={200} radius={0} delay={delay} />
    <div style={{ padding: 16, display: "flex", flexDirection: "column", gap: 8 }}>
      <Sk width="85%" height={14} delay={delay} />
      <Sk width="60%" height={13} delay={delay} />
      <div style={{ display: "flex", alignItems: "center", gap: 4, marginTop: 2 }}>
        {[0,1,2,3,4].map(i => (
          <Sk key={i} width={14} height={14} radius="50%" delay={`${parseFloat(delay)+i*0.03}s`} />
        ))}
        <Sk width={40} height={12} delay={delay} style={{ marginLeft: 4 }} />
      </div>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginTop: 4 }}>
        <Sk width={80} height={20} delay={delay} />
        <Sk width={36} height={36} radius={8} delay={delay} />
      </div>
    </div>
  </div>
);

const SkSidebarSection: React.FC<{ rows?: number; delay?: string }> = ({
  rows = 4,
  delay = "0s",
}) => (
  <div style={{ display: "flex", flexDirection: "column", gap: 12, marginBottom: 24 }}>
    <Sk width={100} height={12} delay={delay} />
    <div style={{ height: 1, background: "#f0f0f0" }} />
    {Array.from({ length: rows }).map((_, i) => (
      <div key={i} style={{ display: "flex", alignItems: "center", gap: 10 }}>
        <Sk width={16} height={16} radius={4} delay={`${parseFloat(delay) + i * 0.06}s`} />
        <Sk width={`${50 + i * 15}%`} height={12} delay={`${parseFloat(delay) + i * 0.06}s`} />
        <Sk width={24} height={12} radius={4} delay={`${parseFloat(delay) + i * 0.06}s`} style={{ marginLeft: "auto" }} />
      </div>
    ))}
  </div>
);

export const ShopSkeleton: React.FC = () => (
  <>
    <style>{shimmer}</style>

    {/* Breadcrumb */}
    <div className="border-b px-4 py-6">
      <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
        <Sk width={40} height={13} />
        <Sk width={10} height={10} radius="50%" />
        <Sk width={40} height={13} />
      </div>
    </div>

    <div className="container mx-auto px-4 py-8 lg:py-12">
      <div className="grid lg:grid-cols-[300px_1fr] gap-8 lg:gap-12">

        {/* Sidebar Skeleton */}
        <aside className="hidden lg:block">
          <div className="bg-card rounded-2xl border p-6 shadow-sm">

            {/* Search */}
            <div style={{ marginBottom: 24 }}>
              <Sk width={60} height={12} style={{ marginBottom: 12 }} />
              <Sk width="100%" height={44} radius={8} />
              <div style={{ height: 1, background: "#f0f0f0", marginTop: 16 }} />
            </div>

            {/* Categories */}
            <SkSidebarSection rows={5} delay="0.05s" />

            {/* Brands */}
            <SkSidebarSection rows={4} delay="0.1s" />

            {/* Price Range */}
            <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
              <Sk width={80} height={12} />
              <div style={{ height: 1, background: "#f0f0f0" }} />
              <Sk width="100%" height={6} radius={3} delay="0.15s" />
              <div style={{ display: "flex", justifyContent: "space-between", marginTop: 4 }}>
                <Sk width={70} height={32} radius={8} delay="0.15s" />
                <Sk width={70} height={32} radius={8} delay="0.18s" />
              </div>
            </div>

          </div>
        </aside>

        {/* Main Content Skeleton */}
        <main>

          {/* Header */}
          <div style={{ marginBottom: 32 }}>
            <Sk width={220} height={40} radius={8} />
            <Sk width={150} height={14} style={{ marginTop: 10 }} />
          </div>

          {/* Toolbar */}
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 24 }}>
            <div style={{ display: "flex", gap: 8 }}>
              <Sk width={100} height={36} radius={8} className="lg:hidden" />
              <Sk width={80} height={24} radius={20} delay="0.05s" />
              <Sk width={80} height={24} radius={20} delay="0.1s" />
            </div>
            <Sk width={180} height={36} radius={8} delay="0.05s" />
          </div>

          {/* Product Grid */}
          <div className="grid grid-cols-2 md:grid-cols-3 xl:grid-cols-4 gap-4 sm:gap-6">
            {Array.from({ length: 12 }).map((_, i) => (
              <SkProductCard key={i} delay={`${i * 0.05}s`} />
            ))}
          </div>

        </main>
      </div>
    </div>
  </>
);