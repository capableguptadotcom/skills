import React from "react";
import { Composition, Folder } from "remotion";
import { CHAPTERS } from "./chapters";
import { Main, totalFrames } from "./Main";
import { sceneFrames } from "./kit/timing";
import { FPS, H, W } from "./kit/theme";

export const RemotionRoot: React.FC = () => (
  <>
    <Composition id="SkillsVideo" component={Main} width={W} height={H} fps={FPS} durationInFrames={totalFrames()} />
    {CHAPTERS.map((ch) => (
      <Folder key={ch.id} name={ch.id}>
        {ch.scenes.map((s) => (
          <Composition key={s.id} id={s.id} component={s.C} width={W} height={H} fps={FPS} durationInFrames={sceneFrames(s.id)} />
        ))}
      </Folder>
    ))}
  </>
);
