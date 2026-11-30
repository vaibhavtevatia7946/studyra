import React from 'react';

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
        <nav className="page-tabs" aria-label="Sections">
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
        </nav>
      )}
    </section>
  );
};
