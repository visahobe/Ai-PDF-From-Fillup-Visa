import { VisaFormData } from "../types";

/**
 * Normalizes country codes and names
 */
export function normalizeCountry(codeOrName: string): string {
  const upper = codeOrName.trim().toUpperCase();
  const countryMap: Record<string, string> = {
    BGD: "BANGLADESH",
    NZL: "NEW ZEALAND",
    AUS: "AUSTRALIA",
    IND: "INDIA",
    USA: "UNITED STATES",
    CAN: "CANADA",
    GBR: "UNITED KINGDOM",
    SGP: "SINGAPORE",
    MYS: "MALAYSIA",
    PAK: "PAKISTAN",
    NPL: "NEPAL",
    LKA: "SRI LANKA",
    DEU: "GERMANY",
    FRA: "FRANCE",
  };

  if (countryMap[upper]) {
    return countryMap[upper];
  }

  // If it's already a full country name in our map or looks like one, return it
  for (const [code, name] of Object.entries(countryMap)) {
    if (upper === name || upper.includes(name) || name.includes(upper)) {
      return name;
    }
  }

  return upper;
}

/**
 * Normalizes gender strings
 */
export function normalizeGender(genderStr: string): "Male" | "Female" | "" {
  const upper = genderStr.trim().toUpperCase();
  if (upper === "M" || upper === "MALE" || upper.includes("MALE") || upper === "H" || upper === "HOMME") {
    return "Male";
  }
  if (upper === "F" || upper === "FEMALE" || upper.includes("FEMALE") || upper === "D" || upper === "FEMME") {
    return "Female";
  }
  return "";
}

/**
 * Replaces typical OCR misread characters in numeric fields
 */
export function cleanNumericString(str: string): string {
  return str
    .replace(/O/g, "0")
    .replace(/Q/g, "0")
    .replace(/U/g, "0")
    .replace(/I/g, "1")
    .replace(/L/g, "1")
    .replace(/Z/g, "2")
    .replace(/S/g, "5")
    .replace(/B/g, "8")
    .replace(/\s+/g, "");
}

/**
 * Parse standard YYMMDD string to "DD MM YYYY" with threshold for birth year
 */
export function parseYYMMDD(yymmdd: string, isExpiry: boolean = false): string {
  const cleaned = cleanNumericString(yymmdd);
  if (!/^\d{6}$/.test(cleaned)) return "";

  const yy = parseInt(cleaned.substring(0, 2), 10);
  const mm = cleaned.substring(2, 4);
  const dd = cleaned.substring(4, 6);

  let year = 2000 + yy;
  if (!isExpiry) {
    // For date of birth, if the year is greater than current year - 100 (e.g. 26), it's in the 1900s
    const currentYear = new Date().getFullYear();
    const currentYY = currentYear % 100;
    if (yy > currentYY) {
      year = 1900 + yy;
    }
  }

  return `${dd} ${mm} ${year}`;
}

/**
 * Highly robust client-side passport OCR parser.
 * Reads the raw text, looks for MRZ lines, extracts fields, and utilizes regex-based layout search as fallbacks.
 */
export function parsePassportTextLocally(
  rawText: string,
  tesseractWords: Array<{ text: string; confidence: number }> = []
): { data: Partial<VisaFormData>; confidences: Record<string, number> } {
  const data: Partial<VisaFormData> = {};
  const confidences: Record<string, number> = {};

  const lines = rawText
    .split("\n")
    .map((line) => line.trim())
    .filter((line) => line.length > 0);

  console.log("Locally parsing passport text. Line count:", lines.length);

  // --- STEP 1: MRZ (MACHINE READABLE ZONE) ANALYSIS ---
  // Look for any lines that resemble the 44-character passport MRZ lines.
  // We clean up extra spaces and normalize to uppercase.
  const mrzLines = lines
    .map((l) => l.replace(/\s+/g, "").toUpperCase())
    .filter((l) => {
      // Standard passport MRZ lines are 44 characters, but let's be flexible (35 to 48 chars)
      // and they should contain at least a few '<' characters or start with 'P<' or 'P' followed by letters
      const hasChevrons = (l.match(/</g) || []).length >= 3;
      const startsWithP = l.startsWith("P") && l.length >= 30;
      return l.length >= 30 && (hasChevrons || startsWithP);
    });

  console.log("Candidate MRZ lines found:", mrzLines);

  let mrzParsed = false;
  let mrzLine1 = "";
  let mrzLine2 = "";

  // Find two consecutive MRZ lines, or find Line 1 (starts with P) and Line 2 (usually starts with alphanumeric/dates)
  if (mrzLines.length >= 2) {
    // Look for the first line that starts with 'P' (often 'P<')
    const line1Index = mrzLines.findIndex((l) => l.startsWith("P"));
    if (line1Index !== -1 && line1Index + 1 < mrzLines.length) {
      mrzLine1 = mrzLines[line1Index];
      mrzLine2 = mrzLines[line1Index + 1];
    } else {
      // Fallback: just use the first two
      mrzLine1 = mrzLines[0];
      mrzLine2 = mrzLines[1];
    }
  } else if (mrzLines.length === 1) {
    // If only one line, see if it is Line 1 or Line 2
    if (mrzLines[0].startsWith("P")) {
      mrzLine1 = mrzLines[0];
    } else {
      mrzLine2 = mrzLines[0];
    }
  }

  // Parse MRZ Line 1: P<USASTEVENS<<JOHN<ROBERT<<<<<<<<<<<<<<<<<<
  if (mrzLine1 && mrzLine1.length >= 10) {
    try {
      // Position 1-2: Document type (P, P<)
      // Position 3-5: Issuing Country Code (e.g. BGD, NZL, USA)
      const countryCode = mrzLine1.substring(2, 5).replace(/</g, "").trim();
      if (countryCode && /^[A-Z]{3}$/.test(countryCode)) {
        data.passCountry = normalizeCountry(countryCode);
        confidences.passCountry = 95;
      }

      // Position 6-44: Surname << Given Names
      const namePart = mrzLine1.substring(5);
      const nameSplit = namePart.split("<<");
      if (nameSplit.length >= 1) {
        const rawFamily = nameSplit[0].replace(/</g, " ").trim();
        if (rawFamily) {
          data.family = rawFamily;
          confidences.family = 94;
        }

        if (nameSplit[1]) {
          const rawGiven = nameSplit[1].replace(/</g, " ").trim();
          if (rawGiven) {
            data.given = rawGiven;
            confidences.given = 93;
          }
        }
      }
      mrzParsed = true;
    } catch (e) {
      console.error("Error parsing MRZ Line 1:", e);
    }
  }

  // Parse MRZ Line 2: 1234567894USA9508154M2612208<<<<<<<<<<<<<<
  if (mrzLine2 && mrzLine2.length >= 25) {
    try {
      // Position 1-9: Passport Number
      const passNumRaw = mrzLine2.substring(0, 9).replace(/</g, "").trim();
      if (passNumRaw && passNumRaw.length >= 6) {
        data.passNum = passNumRaw;
        confidences.passNum = 96;
      }

      // Position 11-13: Nationality (country code)
      const natCode = mrzLine2.substring(10, 13).replace(/</g, "").trim();
      if (natCode && /^[A-Z]{3}$/.test(natCode)) {
        data.country = normalizeCountry(natCode);
        confidences.country = 92;
      }

      // Position 14-19: Date of Birth (YYMMDD)
      const dobRaw = mrzLine2.substring(13, 19);
      if (/^\d{6}$/.test(cleanNumericString(dobRaw))) {
        const dobStr = parseYYMMDD(dobRaw, false);
        if (dobStr) {
          data.dob = dobStr;
          confidences.dob = 91;
        }
      }

      // Position 21: Gender (M, F)
      const genderRaw = mrzLine2.charAt(20);
      const normalizedG = normalizeGender(genderRaw);
      if (normalizedG) {
        data.gender = normalizedG;
        confidences.gender = 99;
      }

      // Position 22-27: Expiration Date (YYMMDD)
      const expRaw = mrzLine2.substring(21, 27);
      if (/^\d{6}$/.test(cleanNumericString(expRaw))) {
        const expStr = parseYYMMDD(expRaw, true);
        if (expStr) {
          data.passExp = expStr;
          confidences.passExp = 90;
        }
      }

      mrzParsed = true;
    } catch (e) {
      console.error("Error parsing MRZ Line 2:", e);
    }
  }

  // --- STEP 2: VISUAL LAYOUT HEURISTICS (FALLBACKS & COMPLEMENTS) ---
  // In addition to MRZ, or if MRZ is missing/unreadable, we scan for text patterns.
  // This is also crucial for finding "Place of Birth" (city), which is never in the MRZ!
  const upperRaw = rawText.toUpperCase();

  // 1. Passport Number
  if (!data.passNum) {
    // Look for patterns like Passport No. EA1234567
    const passNumRegex = /(?:PASSPORT\s*(?:NO|NUMBER)?|DOCUMENT\s*(?:NO)?|PASSEPORT\s*(?:NO)?|NO\s*DE\s*PASSEPORT)[\s.:]*([A-Z0-9]{7,10})/i;
    const match = rawText.match(passNumRegex);
    if (match && match[1]) {
      data.passNum = match[1].trim().toUpperCase();
      confidences.passNum = 88;
    } else {
      // Find any word that looks like a passport number: 1 letter + 7-8 digits OR 9 digits OR 2 letters + 7 digits
      const standaloneNumMatch = rawText.match(/\b([A-Z][0-9]{7,8}|[A-Z]{2}[0-9]{6,7}|[0-9]{9})\b/i);
      if (standaloneNumMatch) {
        data.passNum = standaloneNumMatch[1].trim().toUpperCase();
        confidences.passNum = 78;
      }
    }
  }

  // 2. Dates of Birth and Expiry from Visual Fields
  // We find all standard dates like DD/MM/YYYY, DD.MM.YYYY, DD MMM YYYY, etc.
  const datesFound: Array<{ dateStr: string; year: number; rawText: string; isFuture: boolean }> = [];

  // Match slash / dot / hyphen dates: e.g. 15/08/1995 or 15.08.1995 or 15-08-1995
  const slashDateRegex = /\b(0?[1-9]|[12]\d|3[01])[\/\-\.](0?[1-9]|1[012])[\/\-\.](\d{4}|\d{2})\b/g;
  let dateMatch;
  while ((dateMatch = slashDateRegex.exec(rawText)) !== null) {
    const dd = dateMatch[1].padStart(2, "0");
    const mm = dateMatch[2].padStart(2, "0");
    let yyStr = dateMatch[3];
    let year = parseInt(yyStr, 10);
    if (yyStr.length === 2) {
      year = year < 30 ? 2000 + year : 1900 + year;
    }
    const dateStr = `${dd} ${mm} ${year}`;
    datesFound.push({
      dateStr,
      year,
      rawText: dateMatch[0],
      isFuture: year >= new Date().getFullYear(),
    });
  }

  // Match alpha-month dates: e.g. 15 AUG 1995, 15 AUG/AOU 1995, 15-AUG-1995
  const monthMap: Record<string, string> = {
    JAN: "01", FEB: "02", MAR: "03", APR: "04", MAY: "05", JUN: "06",
    JUL: "07", AUG: "08", SEP: "09", OCT: "10", NOV: "11", DEC: "12",
    AOU: "08", JANV: "01", FEVR: "02", MARS: "03", AVR: "04", MAI: "05",
    JUIN: "06", JUIL: "07", SEPT: "09", OCTO: "10", NOVE: "11", DECE: "12"
  };
  const alphaDateRegex = /\b(0?[1-9]|[12]\d|3[01])[\s\-\/]?(JAN|FEB|MAR|APR|MAY|JUN|JUL|AUG|SEP|OCT|NOV|DEC|AOU)[A-Z]*[\s\-\/]?(\d{4}|\d{2})\b/gi;
  while ((dateMatch = alphaDateRegex.exec(rawText)) !== null) {
    const dd = dateMatch[1].padStart(2, "0");
    const mName = dateMatch[2].toUpperCase();
    const mm = monthMap[mName] || "01";
    let yyStr = dateMatch[3];
    let year = parseInt(yyStr, 10);
    if (yyStr.length === 2) {
      year = year < 30 ? 2000 + year : 1900 + year;
    }
    const dateStr = `${dd} ${mm} ${year}`;
    datesFound.push({
      dateStr,
      year,
      rawText: dateMatch[0],
      isFuture: year >= new Date().getFullYear(),
    });
  }

  // Map dates to DOB and Expiry based on context
  if (datesFound.length > 0) {
    // Sort dates by year
    const pastDates = datesFound.filter((d) => !d.isFuture).sort((a, b) => a.year - b.year);
    const futureDates = datesFound.filter((d) => d.isFuture).sort((a, b) => a.year - b.year);

    if (!data.dob && pastDates.length > 0) {
      // DOB is typically the oldest date or matches keywords
      // Check if any date is near "BIRTH" or "NAISSANCE"
      const dobMatch = pastDates.find((d) => {
        const idx = upperRaw.indexOf(d.rawText.toUpperCase());
        if (idx !== -1) {
          const surrounding = upperRaw.substring(Math.max(0, idx - 50), Math.min(upperRaw.length, idx + 50));
          return surrounding.includes("BIRTH") || surrounding.includes("NAISSANCE") || surrounding.includes("DOB") || surrounding.includes("NÉ");
        }
        return false;
      });

      if (dobMatch) {
        data.dob = dobMatch.dateStr;
        confidences.dob = 87;
      } else {
        // Fallback to oldest past date
        data.dob = pastDates[0].dateStr;
        confidences.dob = 75;
      }
    }

    if (!data.passExp && futureDates.length > 0) {
      // Expiry is typically in the future or matches keywords
      const expMatch = futureDates.find((d) => {
        const idx = upperRaw.indexOf(d.rawText.toUpperCase());
        if (idx !== -1) {
          const surrounding = upperRaw.substring(Math.max(0, idx - 50), Math.min(upperRaw.length, idx + 50));
          return surrounding.includes("EXPIRY") || surrounding.includes("EXPIRATION") || surrounding.includes("VALABLE") || surrounding.includes("UNTIL");
        }
        return false;
      });

      if (expMatch) {
        data.passExp = expMatch.dateStr;
        confidences.passExp = 89;
      } else {
        // Fallback to nearest future date
        data.passExp = futureDates[0].dateStr;
        confidences.passExp = 78;
      }
    }
  }

  // 3. Gender / Sex
  if (!data.gender) {
    const sexMatch = rawText.match(/\b(MALE|FEMALE|HOMME|FEMME)\b/i);
    if (sexMatch) {
      data.gender = normalizeGender(sexMatch[1]);
      confidences.gender = 85;
    } else {
      // Look for single letters M or F surrounded by spaces or near Sex label
      const sexLabelIdx = upperRaw.indexOf("SEX");
      if (sexLabelIdx !== -1) {
        const surrounding = upperRaw.substring(sexLabelIdx, sexLabelIdx + 30);
        if (surrounding.includes(" F ") || surrounding.includes("/F") || surrounding.includes(":F")) {
          data.gender = "Female";
          confidences.gender = 80;
        } else if (surrounding.includes(" M ") || surrounding.includes("/M") || surrounding.includes(":M")) {
          data.gender = "Male";
          confidences.gender = 80;
        }
      }
    }
  }

  // 4. Place of Birth / City of Birth (city)
  if (!data.city) {
    const placeOfBirthKeywords = ["PLACE OF BIRTH", "LIEU DE NAISSANCE", "BIRTHPLACE", "PLACE OF BIRT"];
    for (const kw of placeOfBirthKeywords) {
      const idx = upperRaw.indexOf(kw);
      if (idx !== -1) {
        // Extract the next line or words following it
        const remaining = rawText.substring(idx + kw.length);
        const nextLines = remaining.split("\n").map((l) => l.replace(/^[.:\s-]+/, "").trim()).filter((l) => l.length > 0);
        if (nextLines.length > 0) {
          // Filter out lines that look like dates or labels
          const candidate = nextLines[0];
          if (candidate.length > 2 && candidate.length < 20 && !/^\d/.test(candidate) && !candidate.includes("DATE")) {
            data.city = candidate.toUpperCase();
            confidences.city = 82;
            break;
          }
        }
      }
    }

    // Secondary fallback: common cities
    const commonCities = ["DHAKA", "WELLINGTON", "AUCKLAND", "DELHI", "MUMBAI", "SYDNEY", "MELBOURNE", "LONDON", "NEW YORK", "KOLKATA", "CHITTAGONG", "SYLHET"];
    for (const city of commonCities) {
      if (upperRaw.includes(city)) {
        data.city = city;
        confidences.city = 75;
        break;
      }
    }
  }

  // 5. Country of Birth (country)
  if (!data.country) {
    if (data.passCountry) {
      // Often country of birth matches passport issuing country
      data.country = data.passCountry;
      confidences.country = 80;
    } else {
      // Common countries fallback
      const commonCountries = ["BANGLADESH", "NEW ZEALAND", "AUSTRALIA", "INDIA", "CANADA", "UNITED STATES", "UNITED KINGDOM", "SINGAPORE", "MALAYSIA"];
      for (const country of commonCountries) {
        if (upperRaw.includes(country)) {
          data.country = country;
          confidences.country = 75;
          break;
        }
      }
    }
  }

  // 6. Family & Given names from visual labels (fallback)
  if (!data.family) {
    const surnameKeywords = ["SURNAME", "FAMILY NAME", "NOM", "LAST NAME"];
    for (const kw of surnameKeywords) {
      const idx = upperRaw.indexOf(kw);
      if (idx !== -1) {
        const remaining = rawText.substring(idx + kw.length);
        const nextLines = remaining.split("\n").map((l) => l.replace(/^[.:\s-]+/, "").trim()).filter((l) => l.length > 0);
        if (nextLines.length > 0) {
          const candidate = nextLines[0];
          if (candidate.length > 1 && candidate.length < 25 && !candidate.includes("GIVEN") && !candidate.includes("FIRST")) {
            data.family = candidate.toUpperCase();
            confidences.family = 80;
            break;
          }
        }
      }
    }
  }

  if (!data.given) {
    const givenKeywords = ["GIVEN NAME", "GIVEN NAMES", "FIRST NAME", "PRÉNOMS", "PRENOMS"];
    for (const kw of givenKeywords) {
      const idx = upperRaw.indexOf(kw);
      if (idx !== -1) {
        const remaining = rawText.substring(idx + kw.length);
        const nextLines = remaining.split("\n").map((l) => l.replace(/^[.:\s-]+/, "").trim()).filter((l) => l.length > 0);
        if (nextLines.length > 0) {
          const candidate = nextLines[0];
          if (candidate.length > 1 && candidate.length < 35 && !candidate.includes("SURNAME") && !candidate.includes("LAST")) {
            data.given = candidate.toUpperCase();
            confidences.given = 80;
            break;
          }
        }
      }
    }
  }

  // 7. Contact Details Fallbacks (Email, Phone, Address)
  const emailMatch = rawText.match(/\b([a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,4})\b/i);
  if (emailMatch) {
    data.email = emailMatch[1].trim();
    confidences.email = 95;
  }

  const phoneMatch = rawText.match(/\b(\+?\d[\d-\s]{8,14}\d)\b/);
  if (phoneMatch) {
    data.phone = phoneMatch[1].trim();
    confidences.phone = 90;
  }

  // Ensure every ocrField has some default confidence if it was extracted
  const ocrFields = ["family", "given", "dob", "gender", "city", "country", "passNum", "passCountry", "passExp"];
  ocrFields.forEach((field) => {
    if (data[field as keyof VisaFormData] && !confidences[field]) {
      confidences[field] = 70; // Generic baseline confidence
    }
  });

  // Calculate Average/Overall character confidence based on Tesseract's word levels if available
  if (tesseractWords.length > 0) {
    ocrFields.forEach((field) => {
      const val = data[field as keyof VisaFormData];
      if (val && typeof val === "string") {
        // Find Tesseract words that appear inside this extracted value
        const valWords = val.toUpperCase().split(/\s+/);
        let wordScoresSum = 0;
        let matchedCount = 0;

        for (const vWord of valWords) {
          if (vWord.length < 2) continue;
          const match = tesseractWords.find((tw) => tw.text.toUpperCase().includes(vWord) || vWord.includes(tw.text.toUpperCase()));
          if (match) {
            wordScoresSum += match.confidence;
            matchedCount++;
          }
        }

        if (matchedCount > 0) {
          // Blend our structural confidence with Tesseract's character-level confidence
          const rawTessConf = Math.round(wordScoresSum / matchedCount);
          confidences[field] = Math.min(99, Math.max(50, Math.round(confidences[field]! * 0.4 + rawTessConf * 0.6)));
        }
      }
    });
  }

  return { data, confidences };
}
