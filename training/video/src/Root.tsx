import React from "react";
import { Composition, Folder, Still } from "remotion";
import { Thumbnail } from "./scenes/Thumbnail";
import { CHAPTERS } from "./chapters";
import { Main, totalFrames } from "./Main";
import { sceneFrames } from "./kit/timing";
import { FPS, H, W } from "./kit/theme";

export const RemotionRoot: React.FC = () => (
  <>
    <Still id="Thumbnail" component={Thumbnail} width={W} height={H} />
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
