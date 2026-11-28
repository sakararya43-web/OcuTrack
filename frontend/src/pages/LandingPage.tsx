import React from 'react';
import { Header } from '../components/layout/Header';
import { HelloMondayHero } from '../components/landing/HelloMondayHero';
import { OcuTrackTourSection } from '../components/landing/OcuTrackTourSection';
import { JudgeStoryScroll } from '../components/landing/JudgeStoryScroll';
import { Ocular3DSection } from '../components/landing/Ocular3DSection';
import { HelloMondayProtocols } from '../components/landing/HelloMondayProtocols';
import { JudgeBenchmarkSimulator } from '../components/landing/JudgeBenchmarkSimulator';
import { HelloMondayScience } from '../components/landing/HelloMondayScience';
import { HelloMondayPupilScrubber } from '../components/landing/HelloMondayPupilScrubber';
import { HelloMondayPursuitSandbox } from '../components/landing/HelloMondayPursuitSandbox';
import { HelloMondayLongitudinalSlider } from '../components/landing/HelloMondayLongitudinalSlider';
import { TechnicalArchitectureMatrix } from '../components/landing/TechnicalArchitectureMatrix';
import { HelloMondayFooter } from '../components/landing/HelloMondayFooter';
import { JudgeFloatingHUD } from '../components/landing/JudgeFloatingHUD';

export const LandingPage: React.FC = () => {
  return (
    <div className="min-h-screen bg-[#F9F9F7] text-[#18191B] selection:bg-[#132826] selection:text-[#F2F4EF] overflow-x-hidden">
      <Header />

      <main>
        {/* Cover Spread & Interactive Living Iris Optical Plate */}
        <HelloMondayHero />

        {/* Chapter 01: Interactive 4-Folio Screening Walkthrough + Lightbox */}
        <OcuTrackTourSection />

        {/* Chapter 02: 3-Step Screening Timeline & 5-Act Engineering Chronicle */}
        <JudgeStoryScroll />

        {/* Chapter 03: Contrast Clinical Protocol Spread */}
        <HelloMondayProtocols />

        {/* Chapter 04: Split Data Folio Cohort Simulator */}
        <JudgeBenchmarkSimulator />

        {/* Chapter: Real-Time 3D Ocular Anatomy & Pathway Explorer */}
        <Ocular3DSection />

        {/* Chapter: Autonomic PLR Waveform Scrubber */}
        <HelloMondayPupilScrubber />

        {/* Chapter: Smooth Pursuit Kinematics Arena */}
        <HelloMondayPursuitSandbox />

        {/* Chapter: Dual-Session Longitudinal Split Comparator */}
        <HelloMondayLongitudinalSlider />

        {/* Editorial Scientific Pull-Quote & 11.7 mm Metrology */}
        <HelloMondayScience />

        {/* Chapter 05: 4-Tier Architecture Matrix & Governance FAQ */}
        <TechnicalArchitectureMatrix />
      </main>

      <HelloMondayFooter />
      <JudgeFloatingHUD />
    </div>
  );
};

export default LandingPage;
