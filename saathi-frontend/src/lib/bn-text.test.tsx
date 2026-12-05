import { describe, expect, it } from "vitest";
import { render, screen, act } from "@testing-library/react";
import { BanglaText, translateText } from "@/lib/bn-text";
import { BanglaDigits } from "@/lib/bn-digits";
import { setLang } from "@/lib/i18n";

describe("Bangla text translation", () => {
  it("translates dictionary strings, names and mixed strings", () => {
    expect(translateText("Schedules")).toBe("সময়সূচি");
    expect(translateText("Pending")).toBe("অপেক্ষমাণ");
    expect(translateText("Dr. Rafiq Chowdhury")).toBe("ডা. রফিক চৌধুরী");
    expect(translateText("Itchy skin rash")).toBe("চুলকানিযুক্ত ত্বকের ফুসকুড়ি");
    expect(translateText("Consultation — Dr. Farzana Rahman")).toBe("পরামর্শ — ডা. ফারজানা রহমান");
    expect(translateText("Dr. Rafiq Chowdhury · শনি, ০৫ ডিসে ২০২৬")).toContain("ডা. রফিক চৌধুরী");
    expect(translateText("Fever for ৩ days")).toBe("৩ দিন ধরে জ্বর");
    expect(translateText("Totally unknown sentence")).toBe("Totally unknown sentence");
  });

  it("converts the DOM in Bangla mode and restores English", async () => {
    render(
      <div>
        <BanglaText />
        <BanglaDigits />
        <h1>Appointments</h1>
        <input placeholder="Search patient ID, phone or name…" />
        <span>Completed</span>
        <span>Nusrat Jahan Mim</span>
        <span>Unknown thing</span>
      </div>,
    );
    await act(async () => setLang("bn"));
    expect(screen.getByText("অ্যাপয়েন্টমেন্ট")).toBeTruthy();
    expect(screen.getByPlaceholderText("রোগীর আইডি, ফোন বা নাম খুঁজুন…")).toBeTruthy();
    expect(screen.getByText("নুসরাত জাহান মিম")).toBeTruthy();
    expect(screen.getByText("Unknown thing")).toBeTruthy();
    await act(async () => setLang("en"));
    expect(screen.getByText("Appointments")).toBeTruthy();
    expect(screen.getByPlaceholderText("Search patient ID, phone or name…")).toBeTruthy();
  });

  it("keeps the bilingual brand name unchanged in Bangla mode", async () => {
    const { container } = render(
      <>
        <BanglaText />
        <div data-no-bn translate="no">
          <span lang="en">Saathi</span>{" "}
          <span lang="bn">সাথী</span>
        </div>
      </>,
    );
    const brand = container.querySelector("[data-no-bn]");

    await act(async () => setLang("bn"));
    expect(brand?.textContent).toBe("Saathi সাথী");
    await act(async () => setLang("en"));
    expect(brand?.textContent).toBe("Saathi সাথী");
  });
});

describe("Bangla sentence patterns", () => {
  it("translates run-time sentences and times", () => {
    expect(translateText("Port City Heart Centre accepted your referral. They will book your appointment.")).toContain("পোর্ট সিটি হার্ট সেন্টার");
    expect(translateText("Dr. Sarah Ahmed · 2026-11-20 05:00 PM · Serial 03.")).toContain("ডা. সারাহ আহমেদ");
    expect(translateText("10:00 AM")).toBe("সকাল ১০:০০");
    expect(translateText("urgent · sample collected · Chest discomfort")).toContain("জরুরি");
    expect(translateText("5 / 20 serials left")).toBe("৫ / ২০ সিরিয়াল বাকি");
    expect(translateText("Cardiology referral")).toBe("কার্ডিওলজি রেফারেল");
  });
});
