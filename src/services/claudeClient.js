// Claude API 호출 서비스.
//
// API 키가 환경변수로 제공되면 실제 API를 호출한다.
// 키가 없으면 Mock 모드로 동작하여, 개발/체크 단계에서도 전체 파이프라인을 테스트할 수 있다.
//
// 개발 환경(npm run dev): vite 프록시(/api/anthropic)를 통해 요청
// StackBlitz/프로덕션: 환경변수로 키가 제공되면 브라우저 직접 호출

import { parseLLMJson } from "../utils/jsonParser.js";

const API_ENDPOINT = "/api/anthropic";
const MODEL = import.meta.env.VITE_ANTHROPIC_MODEL || "claude-sonnet-4-6";
const API_KEY = import.meta.env.VITE_ANTHROPIC_API_KEY || "";

// Mock 생성용 템플릿 데이터
// ✅ 개선: section을 "개선"하지, 새로운 글을 쓰지 않습니다
function generateMockDraft(product = {}, instruction = "", section = {}) {
  // 🔍 Mock: generateMockDraft가 받는 instruction 추적
  console.log("\n════════════════════════════════════════");
  console.log("🔍 Mock Mode: generateMockDraft");
  console.log("════════════════════════════════════════");
  console.log("instruction (첫 100자):", instruction?.substring(0, 100));
  console.log("section.title:", section?.title);
  console.log("");

  const productName = product.name || "제품";
  const targetCustomer = product.targetCustomer || product.target || "";
  
  // instruction 분석 - 어느 AI 개선 옵션인지 감지
  const instructionLower = instruction.toLowerCase();
  const isConversion = instructionLower.includes("세일즈 카피라이터") || instructionLower.includes("고객의 구매 결정");
  const isPremium = instructionLower.includes("프리미엄 브랜드 카피") || instructionLower.includes("브랜드의 가치와 철학");
  const isProfessional = instructionLower.includes("제품 기획자") || instructionLower.includes("객관적 우수성");
  const isConcise = instructionLower.includes("모바일 UX") || instructionLower.includes("50% 이하로 압축");
  const isTarget = instructionLower.includes("타깃 전문 마케터") || instructionLower.includes("깊은 공감과 연결");

  // 🔍 옵션 감지 결과 출력
  console.log("옵션 감지 결과:");
  console.log("  isConversion:", isConversion);
  console.log("  isPremium:", isPremium);
  console.log("  isProfessional:", isProfessional);
  console.log("  isConcise:", isConcise);
  console.log("  isTarget:", isTarget);
  console.log("");

  // section 기반 개선만 수행 (새로운 글 금지)
  const originalBody = section?.body || "";
  const originalTitle = section?.title || "";
  const originalItems = section?.items || [];

  // ========================================
  // 1️⃣ 구매 전환형: 문장 순서 개선, 구매 이유 재배치
  // ========================================
  if (isConversion) {
    console.log("✅ 실행: 1️⃣ 구매 전환형");
    if (!originalBody.trim()) {
      // 원문이 없으면 기본 응답
      return {
        title: "선택의 기준",
        body: "제품을 선택할 때 신뢰가 중요합니다.",
        items: [],
        improvement_reason: "원문이 없어 기본 표현으로 작성했습니다."
      };
    }
    
    // originalBody를 기반으로 재배치
    // "구매 이유"가 먼저 나오도록 문장 순서 개선
    let improvedBody = originalBody;
    
    // 예: "신뢰할 수 있는 원료를 사용해 일상 속 꾸준한 관리를 돕는 제품입니다."
    // → "일상 속 꾸준한 관리를 돕기 위해 신뢰할 수 있는 원료를 사용했습니다."
    improvedBody = improvedBody
      .replace(/을\s+사용해\s+/, "을 사용하여 ")
      .replace(/를\s+사용해\s+/, "를 사용하여 ");
    
    return {
      title: originalTitle || "선택의 기준",
      body: improvedBody,
      items: originalItems,
      improvement_reason: "구매 이유를 명확하게 재배치했습니다."
    };
  }

  // ========================================
  // 2️⃣ 브랜드 고급화형: 기존 문장을 세련되게 표현만 개선
  // ========================================
  if (isPremium) {
    console.log("✅ 실행: 2️⃣ 브랜드 고급화형");
    if (!originalBody.trim()) {
      return {
        title: "신뢰의 가치",
        body: "정직한 기준으로 만든 제품입니다.",
        items: [],
        improvement_reason: "원문이 없어 기본 표현으로 작성했습니다."
      };
    }
    
    // 기존 문장의 표현만 세련되게 다듬기
    let refinedBody = originalBody;
    
    // 부사 제거, 자연스러운 표현으로
    refinedBody = refinedBody
      .replace(/매우\s+/, "")
      .replace(/더욱\s+/, "")
      .replace(/더\s+/, "")
      .replace(/정말\s+/, "");
    
    // 마침표 처리
    if (!refinedBody.endsWith("다") && !refinedBody.endsWith("습니다") && !refinedBody.endsWith(".")) {
      if (refinedBody.endsWith("다")) {
        refinedBody = refinedBody.slice(0, -1) + "습니다.";
      } else if (!refinedBody.endsWith(".")) {
        refinedBody += ".";
      }
    }
    
    return {
      title: originalTitle || "신뢰의 가치",
      body: refinedBody,
      items: originalItems,
      improvement_reason: "기존 내용을 더 세련되게 표현했습니다."
    };
  }

  // ========================================
  // 3️⃣ 전문 신뢰형: 기존 문장을 객관적으로 표현 개선
  // ========================================
  if (isProfessional) {
    console.log("✅ 실행: 3️⃣ 전문 신뢰형");
    if (!originalBody.trim()) {
      return {
        title: "기준 있는 선택",
        body: "제공된 정보를 바탕으로 만든 제품입니다.",
        items: [],
        improvement_reason: "원문이 없어 기본 표현으로 작성했습니다."
      };
    }
    
    // 기존 문장을 객관적으로 표현 개선
    let objectiveBody = originalBody;
    
    // 감정적 표현 제거
    objectiveBody = objectiveBody
      .replace(/신뢰할 수 있는/g, "명시된")
      .replace(/엄격한/g, "정해진")
      .replace(/투명한/g, "공개된");
    
    return {
      title: originalTitle || "기준 있는 선택",
      body: objectiveBody,
      items: originalItems,
      improvement_reason: "객관적인 표현으로 개선했습니다."
    };
  }

  // ========================================
  // 4️⃣ 핵심 압축형: 원문 일부 삭제로 실제 축약
  // ========================================
  if (isConcise) {
    console.log("✅ 실행: 4️⃣ 핵심 압축형");
    if (!originalBody.trim()) {
      return {
        title: originalTitle || "선택",
        body: `${productName}.`,
        items: [],
        improvement_reason: "원문이 없어 최소 표현으로 축약했습니다."
      };
    }
    
    // 원문 의미 유지하면서 40~60% 압축
    // 예: "신뢰할 수 있는 원료를 사용해 일상 속 꾸준한 관리를 돕는 제품입니다." (39자)
    // → "신뢰할 수 있는 원료로 꾸준한 관리를 돕습니다." (21자, 46% 압축)
    
    let compressedBody = originalBody;
    
    // 1단계: 기본 문구 축약 (동사 연결 부분)
    compressedBody = compressedBody
      .replace(/을\s+사용해\s+/, "로 ")
      .replace(/를\s+사용해\s+/, "로 ")
      .replace(/을\s+통해\s+/, "로 ")
      .replace(/를\s+통해\s+/, "로 ")
      .replace(/이\s+되는\s+/, "")
      .replace(/가\s+되는\s+/, "");
    
    // 2단계: 불필요한 부사구 제거
    compressedBody = compressedBody
      .replace(/일상\s+속\s+/, "")           // "일상 속" 제거
      .replace(/\s+매우/, "")                 // "매우" 제거
      .replace(/\s+더욱/, "")                 // "더욱" 제거
      .replace(/\s+정말/, "");                // "정말" 제거
    
    // 3단계: 문장 끝 축약 (장황한 표현을 간결하게)
    compressedBody = compressedBody
      .replace(/는\s+제품입니다/, "습니다")  // "는 제품입니다" → "습니다"
      .replace(/\s+입니다/, "습니다");        // "입니다" → "습니다"
    
    // 4단계: 선택적 수식어 축약 (50% 이상 압축 필요시)
    const currentLength = compressedBody.length;
    const targetLength = Math.floor(originalBody.length * 0.5);
    
    if (currentLength > targetLength) {
      // "할 수 있는" → "한" (한국어에서 자연스러운 표현)
      compressedBody = compressedBody
        .replace(/\s+할\s+수\s+있는/, "한")
        .replace(/\s+수\s+있는/, "");
    }
    
    // 5단계: 정리
    compressedBody = compressedBody
      .replace(/\s+\(.*\)/g, "")             // 괄호 제거
      .replace(/\s+및\s+/g, ", ")            // "및"을 쉼표로
      .replace(/\s{2,}/g, " ")               // 여러 공백을 한 칸으로
      .trim();
    
    // 마침표 처리
    if (!compressedBody.endsWith(".")) {
      compressedBody += ".";
    }
    
    return {
      title: originalTitle || "선택",
      body: compressedBody,
      items: [],
      improvement_reason: "핵심 내용으로 축약했습니다."
    };
  }

  // ========================================
  // 5️⃣ 타깃 맞춤형: 첫 문장에 타깃만 추가
  // ========================================
  if (isTarget) {
    console.log("✅ 실행: 5️⃣ 타깃 맞춤형");
    if (!originalBody.trim()) {
      return {
        title: targetCustomer ? `${targetCustomer}을 위한 선택` : "선택",
        body: "제품 정보를 바탕으로 작성했습니다.",
        items: [],
        improvement_reason: "원문이 없어 기본 표현으로 작성했습니다."
      };
    }
    
    // 원문 유지하면서 첫 문장에 타깃만 추가
    let targetedBody = originalBody;
    
    if (targetCustomer && targetCustomer.trim()) {
      // 첫 문장에 타깃 추가
      // 예: "신뢰할 수 있는..." → "40대 여성이라면 신뢰할 수 있는..."
      targetedBody = `${targetCustomer}이라면 ${originalBody}`;
    }
    
    return {
      title: targetCustomer ? `${targetCustomer}을 위한 선택` : originalTitle || "선택",
      body: targetedBody,
      items: originalItems,
      improvement_reason: targetCustomer ? `${targetCustomer}을 중심으로 구성했습니다.` : "타깃 정보가 없어 기존 내용을 유지했습니다."
    };
  }

  // 기본 응답 (instruction이 없거나 매칭되지 않음)
  return {
    title: originalTitle || "선택",
    body: originalBody || "제품 정보를 바탕으로 작성했습니다.",
    items: originalItems,
    improvement_reason: "기본 응답입니다."
  };
}

function generateMockCompliance() {
  return {
    overall_status: "pass",
    severity_count: { critical: 0, warning: 0, info: 0 },
    flags: [],
    summary: "컴플라이언스 체크가 완료되었습니다 (Mock 모드).",
  };
}

// 실제 API 호출 (키가 있을 때)
async function callClaudeApi(prompt, maxTokens = 2000) {
  let endpoint = API_ENDPOINT;
  let headers = { "Content-Type": "application/json" };
  let body = JSON.stringify({
    model: MODEL,
    max_tokens: maxTokens,
    messages: [{ role: "user", content: prompt }],
  });

  // StackBlitz 등 프로덕션 환경에서 API 키가 있으면 직접 호출
  if (API_KEY && typeof window !== "undefined" && window.location.origin.includes("stackblitz")) {
    endpoint = "https://api.anthropic.com/v1/messages";
    headers = {
      "Content-Type": "application/json",
      "x-api-key": API_KEY,
      "anthropic-version": "2023-06-01",
      "anthropic-dangerous-direct-browser-access": "true",
    };
  }

  const res = await fetch(endpoint, {
    method: "POST",
    headers,
    body,
  });

  const data = await res.json();

  if (!res.ok) {
    throw new Error(`API 오류 (${res.status}): ${data?.error?.message || JSON.stringify(data)}`);
  }

  const text = (data.content || []).map((b) => (b.type === "text" ? b.text : "")).join("\n");

  if (!text) {
    throw new Error("응답에 텍스트 내용이 없어요: " + JSON.stringify(data));
  }

  return parseLLMJson(text);
}

/**
 * Claude에 프롬프트를 보내고, JSON으로 파싱된 결과를 반환한다.
 * API 키가 없으면 Mock 모드로 동작한다.
 *
 * @param {string} prompt - 사용자 프롬프트
 * @param {number} maxTokens - 최대 출력 토큰
 * @param {object} context - Mock 모드용 컨텍스트 (product 등)
 * @param {string} stage - Mock 모드 스테이지 ("generation" | "compliance" | "remediation" | "regenerate")
 * @returns {Promise<object>} 파싱된 JSON 객체
 */
export async function callClaude(prompt, maxTokens = 2000, context = {}, stage = "generation") {
  // API 키 없으면 Mock 모드
  if (!API_KEY) {
    // 시뮬레이션 딜레이 (실제 API 호출처럼 보이도록)
    await new Promise((r) => setTimeout(r, 800 + Math.random() * 400));

    // 스테이지별 Mock 응답
    if (stage === "compliance") {
      return generateMockCompliance();
    }
    // ✅ 수정: instruction과 section을 generateMockDraft에 전달
    if (stage === "remediation" || stage === "regenerate") {
      return generateMockDraft(context.product || {}, context.instruction || "", context.section || {});
    }
    // generation, 기타 스테이지
    return generateMockDraft(context.product || {}, context.instruction || "", context.section || {});
  }

  // API 키가 있으면 실제 호출
  return callClaudeApi(prompt, maxTokens);
}
