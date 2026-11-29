import React from 'react';
import { Header } from '../components/layout/Header';
import { HelloMondayHero } from '../components/landing/HelloMondayHero';
import { OcuTrackTourSection } from '../components/landing/OcuTrackTourSection';
import { HelloMondayPupilScrubber } from '../components/landing/HelloMondayPupilScrubber';
import { HelloMondayPursuitSandbox } from '../components/landing/HelloMondayPursuitSandbox';
import { HelloMondayLongitudinalSlider } from '../components/landing/HelloMondayLongitudinalSlider';
import { HelloMondayFooter } from '../components/landing/HelloMondayFooter';
import { JudgeFloatingHUD } from '../components/landing/JudgeFloatingHUD';
import { LandingGuideBox } from '../components/landing/LandingGuideBox';

export const LandingPage: React.FC = () => {
  return (
    <div className="min-h-screen bg-[#F9F9F7] text-[#18191B] selection:bg-[#132826] selection:text-[#F2F4EF] overflow-x-hidden">
      <Header />

      <main>
        {/* Page 1: Cover Spread & Interactive Living Iris Optical Plate */}
        <HelloMondayHero />

        {/* Page 2: 4-Folio Screening Walkthrough (How It Works) */}
        <OcuTrackTourSection />

        {/* Page 3: Autonomic PLR Waveform Scrubber */}
        <HelloMondayPupilScrubber />

        {/* Page 4: Smooth Pursuit Kinematics Arena */}
        <HelloMondayPursuitSandbox />

        {/* Page 5: Dual-Session Longitudinal Split Comparator */}
        <HelloMondayLongitudinalSlider />
      </main>

      <HelloMondayFooter />
      <JudgeFloatingHUD />
      <LandingGuideBox />
    </div>
  );
};

export default LandingPage;
