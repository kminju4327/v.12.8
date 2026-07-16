import { buildImprovePrompt } from "./improvePromptEngine";
import { callClaude } from "../../services/claudeClient";

export function runAIImproveEngine({section={}, productInfo={}, category="", targetCustomer="", brainKnowledge={}, tone="", instruction=""}={}) {
  const prompt = buildImprovePrompt({section, productInfo, category, targetCustomer, brainKnowledge, tone, instruction});

  return {
    prompt,
    result: {
      title: `${section.title || ""}${instruction ? ` (${instruction})` : ""}`,
      body: section.body || "",
      generatedBy: "aiImproveEngine"
    }
  };
}


export async function runAIImproveEngineAsync({
  section = {},
  productInfo = {},
  category = "",
  targetCustomer = "",
  brainKnowledge = {},
  tone = "",
  instruction = ""
} = {}) {
  // 🔍 STEP 3: aiImproveEngine에서 받는 데이터 추적
  console.log("\n════════════════════════════════════════");
  console.log("🔍 STEP 3: aiImproveEngine runAIImproveEngineAsync");
  console.log("════════════════════════════════════════");
  console.log("instruction (첫 100자):", instruction?.substring(0, 100));
  console.log("section.title:", section.title);
  console.log("");

  const prompt = buildImprovePrompt({
    section,
    productInfo,
    category,
    targetCustomer,
    brainKnowledge,
    tone,
    instruction
  });

  // 🔍 STEP 5: callClaude에 전달하는 데이터 추적
  console.log("\n════════════════════════════════════════");
  console.log("🔍 STEP 5: callClaude 호출");
  console.log("════════════════════════════════════════");
  console.log("context.instruction (첫 100자):", instruction?.substring(0, 100));
  console.log("prompt 길이:", prompt.length, "자");
  console.log("context:", {
    product: productInfo?.name,
    section: section?.title,
    instruction: instruction?.substring(0, 50) + "..."
  });
  console.log("");

  // ✅ 수정: instruction을 context에 추가 (Mock 모드 대응)
  const result = await callClaude(
    prompt,
    1200,
    { 
      product: productInfo,
      section: section,
      instruction: instruction
    },
    "regenerate"
  );

  return {
    prompt,
    result: {
      title: result?.title || result?.hero_headline || result?.sections?.[0]?.title || section.title || "",
      body: result?.body || result?.hero_subcopy || result?.sections?.[0]?.body || section.body || "",
      items: result?.items || result?.sections?.[0]?.items || section.items || [],
      raw: result,
      generatedBy: "aiImproveEngineAsync"
    }
  };
}
