const form = document.getElementById("patient-form");
const output = document.getElementById("output");
const homeGlucose = document.querySelector("input[name='homeGlucose']");
const fastingRange = document.querySelector("select[name='fastingRange']");
const postRange = document.querySelector("select[name='postRange']");
const ageInput = document.querySelector("input[name='age']");
const frailtySelect = document.querySelector("select[name='frailty']");
const resetBtn = document.getElementById("reset");
const copyBtn = document.getElementById("copy");

function setSmbgFields(enabled) {
  fastingRange.disabled = !enabled;
  postRange.disabled = !enabled;
}

function setFrailtyField(age) {
  const enable = age >= 65;
  frailtySelect.disabled = !enable;
  if (!enable) {
    frailtySelect.value = "";
  }
}

homeGlucose.addEventListener("change", (e) => {
  setSmbgFields(e.target.checked);
  if (!e.target.checked) {
    fastingRange.value = "";
    postRange.value = "";
  }
});

ageInput.addEventListener("input", (e) => {
  const age = Number(e.target.value || 0);
  setFrailtyField(age);
});

resetBtn.addEventListener("click", () => {
  form.reset();
  setSmbgFields(false);
  setFrailtyField(0);
  output.textContent = "Fill the form and click “Generate Output”.";
});

copyBtn.addEventListener("click", async () => {
  if (!output.textContent.trim()) return;
  await navigator.clipboard.writeText(output.textContent);
  copyBtn.textContent = "Copied";
  setTimeout(() => (copyBtn.textContent = "Copy Output"), 1200);
});

function parseAcr(value) {
  const trimmed = value.trim().toLowerCase();
  if (trimmed === "unknown") return null;
  const num = Number(trimmed);
  return Number.isFinite(num) ? num : null;
}

function kdigoG(egfr) {
  if (egfr >= 90) return "G1";
  if (egfr >= 60) return "G2";
  if (egfr >= 45) return "G3a";
  if (egfr >= 30) return "G3b";
  if (egfr >= 15) return "G4";
  return "G5";
}

function kdigoA(acr) {
  if (acr === null) return "A?";
  if (acr < 30) return "A1";
  if (acr <= 300) return "A2";
  return "A3";
}

function fastingHigh(range) {
  return ["130-160", "160-200", ">200"].includes(range);
}

function postHigh(range) {
  return ["180-200", "200-220", ">220"].includes(range);
}

function buildOutput(data) {
  const age = data.age;
  const hba1c = data.hba1c;
  const egfr = data.egfr;
  const acr = data.acr;
  const assessment = data.assessment;
  const frailty = data.frailty;

  const hasHome = data.homeGlucose;
  const fasting = data.fastingRange;
  const post = data.postRange;

  const isFrailty = age >= 65 && frailty === "yes";
  const chaotic = assessment === "Chaotic";
  const worsening = assessment === "Worsening";

  const hasASCVD = data.ascvd;
  const hasHF = data.hf;

  const onDpp4 = data.dpp4;
  const onGlp1 = data.glp1;

  const socioNo = data.socio === "no";
  const dietNo = data.diet === "no";

  const hba1cHigh = hba1c >= 10;
  const egfrEligibleSglt2 = egfr >= 20;
  const acrHigh = acr !== null && acr >= 300;

  const kdigo = `${kdigoG(egfr)}/${kdigoA(acr)}`;
  const renalStatus = acr === null ? `${kdigo} (ACR unknown)` : kdigo;

  let targetA1c = "around 7.0% (individualize)";
  if (isFrailty) {
    targetA1c = "8.0–8.5%";
  } else if (chaotic) {
    targetA1c = "less stringent than standard (e.g., 7.5–8.0%)";
  }

  let glycemicPattern = "No SMBG data. HbA1c suggests overall glycemic burden.";
  if (hasHome && fasting && post) {
    const fHigh = fastingHigh(fasting);
    const pHigh = postHigh(post);
    if (fHigh && !pHigh) {
      glycemicPattern = "Fasting elevated with postprandial controlled: basal insufficiency likely.";
    } else if (!fHigh && pHigh) {
      glycemicPattern = "Postprandial elevated with fasting acceptable: postprandial burden predominant.";
    } else if (fHigh && pHigh) {
      glycemicPattern = "Both fasting and postprandial elevated: overall regimen likely inadequate.";
    } else {
      glycemicPattern = "Fasting and postprandial within target ranges.";
    }
  }

  let controlStatus = "Suboptimal";
  if (hba1c < 7) controlStatus = "At or near target";
  if (isFrailty && hba1c <= 8.5) controlStatus = "At or near geriatric target";
  if (chaotic) controlStatus = "Unstable";

  const primary = [];
  const alternative = [];
  const notRecommended = [];
  const safety = [];

  if (hba1cHigh) {
    if (isFrailty || socioNo || chaotic) {
      primary.push(
        "Consider a simplified insulin-based strategy (basal-focused) to address marked hyperglycemia."
      );
      primary.push("Avoid complex titration; emphasize safety and practical feasibility.");
    } else {
      primary.push(
        "Consider insulin-based strategy for marked hyperglycemia; if already on basal, consider clinician‑led intensification."
      );
      primary.push("Pair with a non-insulin agent where appropriate to reduce insulin burden.");
    }
  } else {
    if (hasHF && egfrEligibleSglt2) {
      primary.push("Prioritize SGLT2 inhibitor for heart failure and renal benefit.");
    } else if (hasASCVD) {
      primary.push("Prefer GLP‑1 RA with proven ASCVD benefit.");
    } else if (egfrEligibleSglt2) {
      primary.push("Add or optimize SGLT2 inhibitor for cardiorenal protection.");
    } else if (dietNo) {
      primary.push("Prefer GLP‑1 RA or other non‑insulin strategies targeting postprandial burden.");
    } else {
      primary.push("Optimize non‑insulin therapy; reinforce lifestyle and metformin if tolerated.");
    }

    if (socioNo) {
      primary.push("Select simple regimens (weekly injectables or once‑daily options). Avoid complexity.");
    }
  }

  if (dietNo && !onGlp1) {
    alternative.push("GLP‑1 RA can be considered to target postprandial hyperglycemia and weight burden.");
  } else if (egfrEligibleSglt2 && !data.sglt2) {
    alternative.push("SGLT2 inhibitor is reasonable if not already used and no contraindications.");
  } else {
    alternative.push("Reassess adherence barriers and simplify regimen if needed.");
  }

  if (acrHigh) {
    alternative.push("Optimize RAAS blockade given albuminuria ≥300 mg/g.");
  }

  notRecommended.push("GLP‑1 RA + DPP‑4 inhibitor combination (no added benefit)." );
  if (socioNo || isFrailty || chaotic) {
    notRecommended.push("Basal‑bolus or other complex insulin regimens due to adherence/hypoglycemia risk.");
  }
  if (!egfrEligibleSglt2) {
    notRecommended.push("SGLT2 inhibitors when eGFR <20 mL/min.");
  }

  safety.push("Avoid HbA1c reduction >3% over ~3 months (retinopathy risk)." );
  safety.push("SGLT2 inhibitors: caution with dehydration, fasting, or acute illness." );
  if (chaotic) safety.push("Simplify treatment and avoid aggressive titration." );

  let followUp = "Reassess in 8–12 weeks with HbA1c and SMBG/CGM review.";
  if (hba1cHigh || worsening || chaotic) {
    followUp = "Reassess in 2–4 weeks; monitor symptoms, SMBG/CGM, renal labs.";
  }

  return [
    "CLINICAL SUMMARY",
    `- Diabetes Control Status: ${controlStatus}`,
    `- Renal Status (KDIGO classification): ${renalStatus}`,
    `- Individualized HbA1c Target: ${targetA1c}`,
    "",
    "GLYCEMIC PATTERN INTERPRETATION",
    `- ${glycemicPattern}`,
    "",
    "GUIDELINE-CONSISTENT TREATMENT SUGGESTION",
    "Primary Option:",
    `- ${primary.join(" ")}`,
    "",
    "Alternative Option:",
    `- ${alternative.join(" ")}`,
    "",
    "NOT RECOMMENDED AND WHY",
    ...notRecommended.map((item) => `- ${item}`),
    "",
    "SAFETY NOTES",
    ...safety.map((item) => `- ${item}`),
    "",
    "FOLLOW-UP SUGGESTION",
    `- ${followUp}`,
    "",
    "This output is a clinical decision support suggestion.",
    "Final treatment decisions belong to the treating physician.",
  ].join("\n");
}

form.addEventListener("submit", (e) => {
  e.preventDefault();

  const acrRaw = form.acr.value.trim().toLowerCase();
  const data = {
    age: Number(form.age.value),
    sex: form.sex.value,
    height: Number(form.height.value),
    weight: Number(form.weight.value),
    hba1c: Number(form.hba1c.value),
    creatinine: Number(form.creatinine.value),
    egfr: Number(form.egfr.value),
    acr: parseAcr(form.acr.value),
    homeGlucose: form.homeGlucose.checked,
    fastingRange: form.fastingRange.value,
    postRange: form.postRange.value,
    hypertension: form.hypertension.checked,
    ascvd: form.ascvd.checked,
    hf: form.hf.checked,
    metformin: form.metformin.checked,
    sglt2: form.sglt2.checked,
    glp1: form.glp1.checked,
    dpp4: form.dpp4.checked,
    basal: form.basal.checked,
    premix: form.premix.checked,
    socio: form.socio.value,
    diet: form.diet.value,
    assessment: form.assessment.value,
    frailty: form.frailty.value,
  };

  if (data.acr === null && acrRaw !== "unknown") {
    output.textContent = "Albumin/Creatinine Ratio must be a number or 'unknown'.";
    return;
  }

  if (data.homeGlucose && (!data.fastingRange || !data.postRange)) {
    output.textContent = "Please select both fasting and postprandial ranges.";
    return;
  }

  if (data.age >= 65 && !data.frailty) {
    output.textContent = "Please select Geriatric Frailty status.";
    return;
  }

  output.textContent = buildOutput(data);
});
