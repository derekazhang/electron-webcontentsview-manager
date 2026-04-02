import type { ReactElement } from "react";
import { WCVNode } from "@ewm/react";
import { Group, Panel, Separator } from "react-resizable-panels";
import { nodeStyle, stageStyle } from "../lib/ui";

export function LeftRightPage(): ReactElement {
  return (
    <div style={stageStyle}>
      <Group orientation="horizontal" style={{ height: "100%" }}>
        <Panel defaultSize={45} minSize={20}>
          <WCVNode
            id="left-right-left"
            name="LeftNews"
            url="https://news.ycombinator.com"
            nodeStyle={nodeStyle}
            debug={true}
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
            id="left-right-right"
            name="RightGithub"
            url="https://github.com"
            nodeStyle={nodeStyle}
          />
        </Panel>
      </Group>
    </div>
  );
}
