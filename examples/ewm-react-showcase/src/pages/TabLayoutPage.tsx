import { useMemo, useState, type ReactElement } from "react";
import { WCVNode } from "@ewm/react";
import { Group, Panel, Separator } from "react-resizable-panels";
import { nodeStyle, stageStyle } from "../lib/ui";

const tabConfigs = [
  {
    key: "work",
    label: "工作",
    leftUrl: "https://github.com",
    rightUrl: "https://linear.app",
  },
  {
    key: "study",
    label: "学习",
    leftUrl: "https://developer.mozilla.org",
    rightUrl: "https://www.typescriptlang.org/docs",
  },
  {
    key: "news",
    label: "资讯",
    leftUrl: "https://news.ycombinator.com",
    rightUrl: "https://www.reddit.com/r/programming/",
  },
] as const;

export function TabLayoutPage(): ReactElement {
  const [activeTab, setActiveTab] = useState<(typeof tabConfigs)[number]["key"]>("work");

  const activeConfig = useMemo(
    () => tabConfigs.find((tab) => tab.key === activeTab) ?? tabConfigs[0],
    [activeTab],
  );

  return (
    <div style={{ display: "flex", flexDirection: "column", flex: 1, minHeight: 0, gap: 8 }}>
      <div style={{ display: "flex", gap: 8 }}>
        {tabConfigs.map((tab) => (
          <button
            key={tab.key}
            onClick={() => setActiveTab(tab.key)}
            style={{
              height: 34,
              borderRadius: 8,
              border: "1px solid #ddd",
              background: activeTab === tab.key ? "#111827" : "#fff",
              color: activeTab === tab.key ? "#fff" : "#111827",
              padding: "0 12px",
              cursor: "pointer",
            }}
          >
            {tab.label}
          </button>
        ))}
      </div>

      <div style={stageStyle}>
        <Group orientation="horizontal" style={{ height: "100%" }}>
          <Panel defaultSize={50} minSize={20}>
            <WCVNode
              id={`tab-left-${activeConfig.key}`}
              name={`TabLeft${activeConfig.key}`}
              url={activeConfig.leftUrl}
              nodeStyle={nodeStyle}
            />
          </Panel>
          <Separator
            style={{
              width: 8,
              background: "rgba(15, 23, 42, 0.18)",
              cursor: "col-resize",
            }}
          />
          <Panel minSize={20}>
            <WCVNode
              id={`tab-right-${activeConfig.key}`}
              name={`TabRight${activeConfig.key}`}
              url={activeConfig.rightUrl}
              nodeStyle={nodeStyle}
            />
          </Panel>
        </Group>
      </div>
    </div>
  );
}
