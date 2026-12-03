import React from "react";
import { Composition } from "remotion";
import { Avatar } from "./Avatar";
import { Banner } from "./Banner";
import { HamsterCut } from "./HamsterCut";
import { Folge01, FOLGE01_SECONDS } from "./folgen/folge01";
import { Seminar01, SEMINAR01_SECONDS } from "./folgen/seminar01";
import { Seminar02, SEMINAR02_SECONDS } from "./folgen/seminar02";
import { Seminar03, SEMINAR03_SECONDS } from "./folgen/seminar03";
import { Seminar04, SEMINAR04_SECONDS } from "./folgen/seminar04";
import { Seminar05, SEMINAR05_SECONDS } from "./folgen/seminar05";
import { Seminar06, SEMINAR06_SECONDS } from "./folgen/seminar06";
import { Seminar07, SEMINAR07_SECONDS } from "./folgen/seminar07";
import { Seminar09, SEMINAR09_SECONDS } from "./folgen/seminar09";
import { Seminar10, SEMINAR10_SECONDS } from "./folgen/seminar10";
import { Folge02, FOLGE02_SECONDS } from "./folgen/folge02";
import { Folge03, FOLGE03_SECONDS } from "./folgen/folge03";
import { Folge04, FOLGE04_SECONDS } from "./folgen/folge04";
import { Folge05, FOLGE05_SECONDS } from "./folgen/folge05";
import { Folge06, FOLGE06_SECONDS } from "./folgen/folge06";
import { Folge07, FOLGE07_SECONDS } from "./folgen/folge07";
import { Folge08, FOLGE08_SECONDS } from "./folgen/folge08";
import { Folge09, FOLGE09_SECONDS } from "./folgen/folge09";
import { Folge10, FOLGE10_SECONDS } from "./folgen/folge10";
import { Folge11, FOLGE11_SECONDS } from "./folgen/folge11";
import { Folge12, FOLGE12_SECONDS } from "./folgen/folge12";
import { Folge13, FOLGE13_SECONDS } from "./folgen/folge13";
import { Folge14, FOLGE14_SECONDS } from "./folgen/folge14";
import { Folge15, FOLGE15_SECONDS, Folge15Cover } from "./folgen/folge15";
import { Folge16, FOLGE16_SECONDS, Folge16Cover } from "./folgen/folge16";
import { Folge12Cover as Folge12CoverEl } from "./scenes/folge12";
import { Reel, calculateReelMetadata, ReelProps } from "./v3/Reel";

// Jede neue Folge: src/folgen/folgeNN.tsx anlegen und hier eine Composition "FolgeNN" ergänzen.
const FOLGEN: { id: string; component: React.FC; seconds: number }[] = [
  { id: "Folge01", component: Folge01, seconds: FOLGE01_SECONDS },
  { id: "Seminar01", component: Seminar01, seconds: SEMINAR01_SECONDS },
  { id: "Seminar02", component: Seminar02, seconds: SEMINAR02_SECONDS },
  { id: "Seminar03", component: Seminar03, seconds: SEMINAR03_SECONDS },
  { id: "Seminar04", component: Seminar04, seconds: SEMINAR04_SECONDS },
  { id: "Seminar05", component: Seminar05, seconds: SEMINAR05_SECONDS },
  { id: "Seminar06", component: Seminar06, seconds: SEMINAR06_SECONDS },
  { id: "Seminar07", component: Seminar07, seconds: SEMINAR07_SECONDS },
  { id: "Seminar09", component: Seminar09, seconds: SEMINAR09_SECONDS },
  { id: "Seminar10", component: Seminar10, seconds: SEMINAR10_SECONDS },
  { id: "Folge02", component: Folge02, seconds: FOLGE02_SECONDS },
  { id: "Folge03", component: Folge03, seconds: FOLGE03_SECONDS },
  { id: "Folge04", component: Folge04, seconds: FOLGE04_SECONDS },
  { id: "Folge05", component: Folge05, seconds: FOLGE05_SECONDS },
  { id: "Folge06", component: Folge06, seconds: FOLGE06_SECONDS },
  { id: "Folge07", component: Folge07, seconds: FOLGE07_SECONDS },
  { id: "Folge08", component: Folge08, seconds: FOLGE08_SECONDS },
  { id: "Folge09", component: Folge09, seconds: FOLGE09_SECONDS },
  { id: "Folge10", component: Folge10, seconds: FOLGE10_SECONDS },
  { id: "Folge11", component: Folge11, seconds: FOLGE11_SECONDS },
  { id: "Folge12", component: Folge12, seconds: FOLGE12_SECONDS },
  { id: "Folge13", component: Folge13, seconds: FOLGE13_SECONDS },
  { id: "Folge14", component: Folge14, seconds: FOLGE14_SECONDS },
  { id: "Folge15", component: Folge15, seconds: FOLGE15_SECONDS },
  { id: "Folge15Cover", component: Folge15Cover, seconds: 1 },
  { id: "Folge16", component: Folge16, seconds: FOLGE16_SECONDS },
  { id: "Folge16Cover", component: Folge16Cover, seconds: 1 },
];

export const RemotionRoot: React.FC = () => (
  <>
    <Composition id="HamsterCut" component={HamsterCut} durationInFrames={1} fps={30} width={640} height={640} />
    <Composition id="Banner" component={Banner} durationInFrames={1} fps={30} width={2560} height={1440} />
    <Composition id="Folge12Cover" component={Folge12CoverEl} durationInFrames={30} fps={30} width={1080} height={1920} />
    <Composition id="Reel" component={Reel} durationInFrames={600} fps={30} width={1080} height={1920} calculateMetadata={calculateReelMetadata} defaultProps={{ audio: "reels/test/voice.mp3", words: [], totalSeconds: 20, beats: [] } as ReelProps} />
    <Composition id="Avatar" component={Avatar} durationInFrames={1} fps={30} width={1080} height={1080} />
    {FOLGEN.map((f) => (
      <Composition key={f.id} id={f.id} component={f.component} durationInFrames={Math.round(f.seconds * 30)} fps={30} width={1080} height={1920} />
    ))}
  </>
);
