
import { GoogleGenAI, Type } from "@google/genai";
import { Position, TradeLog, PositionType, UserCapital } from "../types";

// Always use process.env.API_KEY directly for initialization as per guideline.
const getAI = () => new GoogleGenAI({ apiKey: process.env.API_KEY });

/**
 * 分析当前资产配置合理性 (Cash vs Assets)
 */
export const analyzeCapitalAllocation = async (capital: UserCapital, currentPositionsValue: number) => {
  const ai = getAI();
  const prompt = `
    你是一名顶级私人财富管理顾问。请分析用户的资产配置：
    - 总资产: $${capital.totalCapital}
    - 现有持仓市值: $${currentPositionsValue}
    - 可用现金: $${capital.availableCash}
    
    分析要求：
    1. 计算当前的现金占比。
    2. 根据当前市场环境（请通过搜索工具了解最近一周的股市情绪），给出合理建议。
    3. 如果现金占比过低（<15%）或过高（>50%），给出明确的风险警报。
    4. 给出具体操作策略：是应该继续观望，还是逢低分批买入，或是卖出部分卫星仓位回笼资金。
    
    请用简短有力的 Markdown 格式输出。
  `;

  try {
    const response = await ai.models.generateContent({
      model: 'gemini-3-flash-preview',
      contents: { parts: [{ text: prompt }] },
      config: { tools: [{ googleSearch: {} }] }
    });
    return response.text;
  } catch (e) {
    return "分析失败，请检查网络。";
  }
};

/**
 * 观察仓建仓策略分析
 */
export const planObservationEntry = async (targetAmount: number, observations: Position[]) => {
  const ai = getAI();
  const symbols = observations.map(o => `${o.name}(${o.symbol})`).join(', ');
  const prompt = `
    你是一名顶级量化交易员和投资顾问。用户计划投入总计 $${targetAmount} 资金买入以下观察仓标的：${symbols}。
    
    请根据这些标的的实时行情和技术面趋势（请务必使用搜索工具查询最新动态），给出极具专业性的建仓报告。
    
    报告必须严格遵循以下 Markdown 结构：
    
    # 核心摘要
    简述当前大盘环境对这几款标的的影响，给出总体的策略态度（如：激进建仓、稳健分批、谨慎观望）。
    
    # 资金分配方案
    使用 Markdown 表格列出：标的名称、建议投入总额(USD)、分配占比(%)、理由简述。
    
    # 分步执行蓝图
    针对每一个标的（${symbols}），分别给出具体的买入计划：
    - 标的名称 (代码)
    - 第一笔（头寸）：建议价格及仓位比例（例如：现价买入30%）。
    - 第二笔（补仓）：建议触发的价格条件或时间点（例如：回踩 20 日线买入40%）。
    - 第三笔（完善）：最终确立仓位的价格条件（例如：突破关键压力位买入30%）。
    - 预期持仓均价目标。
    
    # 策略逻辑与风控
    解释此次分配逻辑。设定明确的止损警戒线和应对极端市场波动的方案。
    
    注意：
    - 语气专业冷静。
    - 确保金额总计等于 $${targetAmount}。
    - 重点突出，逻辑清晰。
  `;

  try {
    const response = await ai.models.generateContent({
      model: 'gemini-3-pro-preview',
      contents: { parts: [{ text: prompt }] },
      config: { 
        tools: [{ googleSearch: {} }],
        thinkingConfig: { thinkingBudget: 4000 }
      }
    });
    return response.text;
  } catch (e) {
    return "生成计划失败，请检查 API 配置或网络。";
  }
};

export const extractPositionsFromImage = async (base64Image: string, mimeType: string = 'image/png'): Promise<Partial<Position>[]> => {
  const ai = getAI();
  const prompt = "请分析这张股票持仓截图，提取其中的持仓数据。注意识别标的代码（如 00700 或 TSLA）、名称、持仓均价和持仓数量。以 JSON 数组格式返回。";
  const response = await ai.models.generateContent({
    model: 'gemini-3-flash-preview',
    contents: { parts: [{ inlineData: { mimeType, data: base64Image } }, { text: prompt }] },
    config: { responseMimeType: "application/json" }
  });
  return JSON.parse(response.text || '[]');
};

export const fetchLatestPrices = async (symbols: string[]): Promise<Record<string, { price: number; change: number; changePercent: number }>> => {
  if (symbols.length === 0) return {};
  const ai = getAI();
  const prompt = `查询以下标的实时行情：${symbols.join(', ')}。返回JSON格式: {"代码": {"price": 现价, "change": 涨跌额, "changePercent": 涨跌幅}}`;
  const response = await ai.models.generateContent({
    model: 'gemini-3-flash-preview',
    contents: { parts: [{ text: prompt }] },
    config: { tools: [{ googleSearch: {} }], responseMimeType: "application/json" }
  });
  return JSON.parse(response.text || '{}');
};

export const analyzeSinglePosition = async (position: Position) => {
  const ai = getAI();
  const prompt = `深度诊股: ${position.name} (${position.symbol})，现价${position.currentPrice}，成本${position.avgCost}。给出操作建议。`;
  const response = await ai.models.generateContent({
    model: 'gemini-3-pro-preview',
    contents: { parts: [{ text: prompt }] },
    config: { tools: [{ googleSearch: {} }] }
  });
  return response.text;
};

export const analyzeTradeBehavior = async (logs: TradeLog[], positions: Position[]) => {
  const ai = getAI();
  const prompt = `分析持仓建议: ${JSON.stringify(positions)}，记录: ${JSON.stringify(logs)}。`;
  const response = await ai.models.generateContent({
    model: 'gemini-3-pro-preview',
    contents: { parts: [{ text: prompt }] },
    config: { tools: [{ googleSearch: {} }] }
  });
  return response.text;
};

export const reviewSingleTrade = async (log: TradeLog, currentPosition?: Position) => {
  const ai = getAI();
  const prompt = `复盘交易: ${JSON.stringify(log)}。`;
  const response = await ai.models.generateContent({
    model: 'gemini-3-flash-preview',
    contents: { parts: [{ text: prompt }] }
  });
  return response.text;
};
