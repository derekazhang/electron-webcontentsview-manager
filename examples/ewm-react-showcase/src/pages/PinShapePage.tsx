import type { ReactElement } from "react";
import { WCVNode } from "@ewm/react";
import { Group, Panel, Separator } from "react-resizable-panels";
import { nodeStyle, stageStyle } from "../lib/ui";

export function PinShapePage(): ReactElement {
  return (
    <div style={stageStyle}>
      <Group orientation="vertical" style={{ height: "100%" }}>
        <Panel defaultSize={44} minSize={25}>
          <WCVNode
            id="pin-top"
            name="PinTop"
            url="https://example.com"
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
        <Panel minSize={25}>
          <Group orientation="horizontal" style={{ height: "100%" }}>
            <Panel defaultSize={50} minSize={20}>
              <WCVNode
                id="pin-bottom-left"
                name="PinBottomLeft"
                url="https://github.com/trending"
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
                id="pin-bottom-right"
                name="PinBottomRight"
                url="https://stackoverflow.com"
                nodeStyle={nodeStyle}
              />
            </Panel>
          </Group>
        </Panel>
      </Group>
    </div>
  );
}
