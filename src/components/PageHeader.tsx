import React, { useLayoutEffect, useRef, useState } from 'react';

export interface TabDef {
  id: string;
  label: string;
  path: string;
  count?: number;
}

interface PageHeaderProps {
  title: string;
  subtitle: string;
  action?: React.ReactNode;
  tabs?: TabDef[];
  activeTab?: string;
  onTabClick?: (path: string) => void;
}

export const PageHeader: React.FC<PageHeaderProps> = ({
  title,
  subtitle,
  action,
  tabs,
  activeTab,
  onTabClick,
}) => {
  const navRef = useRef<HTMLElement>(null);
  const [lineStyle, setLineStyle] = useState<{ left: number; width: number; opacity: number }>({
    left: 0,
    width: 0,
    opacity: 0,
  });

  useLayoutEffect(() => {
    const nav = navRef.current;
    if (!nav) return;
    const update = () => {
      const activeEl = nav.querySelector('.page-tab.is-active') as HTMLElement | null;
      if (!activeEl) {
        setLineStyle((s) => ({ ...s, opacity: 0 }));
        return;
      }
      setLineStyle({
        left: activeEl.offsetLeft,
        width: activeEl.offsetWidth,
        opacity: 1,
      });
    };
    update();
    window.addEventListener('resize', update);
    return () => window.removeEventListener('resize', update);
  }, [activeTab, tabs]);

  return (
    <section className="page-head glass">
      <div className="page-head__top">
        <div>
          <h1 className="page-head__title">{title}</h1>
          <p className="page-head__sub">{subtitle}</p>
        </div>
        {action && <div>{action}</div>}
      </div>
      {tabs && tabs.length > 0 && (
        <nav className="page-tabs" aria-label="Sections" ref={navRef}>
          {tabs.map((tab) => {
            const isActive = tab.id === activeTab;
            return (
              <button
                key={tab.id}
                type="button"
                className={`page-tab ${isActive ? 'is-active' : ''}`}
                onClick={() => onTabClick?.(tab.path)}
              >
                <span>{tab.label}</span>
                {typeof tab.count === 'number' && (
                  <span className="tab-count">{tab.count}</span>
                )}
              </button>
            );
          })}
          <span
            className="page-tabs__line"
            aria-hidden="true"
            style={{
              width: `${lineStyle.width}px`,
              transform: `translateX(${lineStyle.left}px)`,
              opacity: lineStyle.opacity,
            }}
          />
        </nav>
      )}
    </section>
  );
};
