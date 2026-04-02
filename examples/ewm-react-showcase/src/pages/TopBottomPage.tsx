import type { ReactElement } from "react";
import { WCVNode } from "@ewm/react";
import { Group, Panel, Separator } from "react-resizable-panels";
import { nodeStyle, stageStyle } from "../lib/ui";

export function TopBottomPage(): ReactElement {
  return (
    <div style={stageStyle}>
      <Group orientation="vertical" style={{ height: "100%" }}>
        <Panel defaultSize={55} minSize={20}>
          <WCVNode
            id="top-bottom-top"
            name="TopMdn"
            url="https://developer.mozilla.org"
            nodeStyle={nodeStyle}
          />
        </Panel>
        <Separator
          style={{
            height: 8,
            background: "rgba(15, 23, 42, 0.18)",
            cursor: "row-resize",
          }}
        />
        <Panel minSize={20}>
          <WCVNode
            id="top-bottom-bottom"
            name="BottomWiki"
            url="https://www.wikipedia.org"
            nodeStyle={nodeStyle}
          />
        </Panel>
      </Group>
    </div>
  );
}
