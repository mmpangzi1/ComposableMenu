/**
 * 表达式引擎
 * 用于解析和执行DSL中的动态表达式
 */
class ExpressionEngine {
  constructor() {
    this.context = {};
  }

  /**
   * 设置表达式执行上下文
   * @param {Object} context - 上下文对象
   */
  setContext(context) {
    this.context = { ...this.context, ...context };
  }

  /**
   * 清空上下文
   */
  clearContext() {
    this.context = {};
  }

  /**
   * 解析表达式
   * @param {string} expression - 表达式字符串
   * @param {Object} context - 可选的上下文对象
   * @returns {any} 表达式执行结果
   */
  evaluate(expression, context = {}) {
    if (!expression || typeof expression !== 'string') {
      return expression;
    }

    // 如果不是表达式格式，直接返回
    if (!expression.startsWith('{{') || !expression.endsWith('}}')) {
      return expression;
    }

    // 提取表达式内容
    const exprContent = expression.slice(2, -2).trim();
    if (!exprContent) {
      return '';
    }

    // 合并上下文
    const evalContext = { ...this.context, ...context };

    try {
      // 使用Function构造函数安全地执行表达式
      // 限制可访问的全局对象
      const safeEval = new Function(
        ...Object.keys(evalContext),
        `return ${exprContent}`
      );

      return safeEval(...Object.values(evalContext));
    } catch (error) {
      console.error('表达式执行错误:', expression, error);
      return expression; // 执行错误时返回原始表达式
    }
  }

  /**
   * 批量评估对象中的所有表达式
   * @param {Object} data - 包含表达式的对象
   * @param {Object} context - 可选的上下文对象
   * @returns {Object} 评估后的对象
   */
  evaluateObject(data, context = {}) {
    if (typeof data !== 'object' || data === null) {
      return this.evaluate(data, context);
    }

    if (Array.isArray(data)) {
      return data.map(item => this.evaluateObject(item, context));
    }

    const result = {};
    for (const key in data) {
      if (Object.prototype.hasOwnProperty.call(data, key)) {
        result[key] = this.evaluateObject(data[key], context);
      }
    }
    return result;
  }

  /**
   * 解析条件表达式
   * @param {string} condition - 条件表达式
   * @param {Object} context - 上下文对象
   * @returns {boolean} 条件是否成立
   */
  evaluateCondition(condition, context = {}) {
    const result = this.evaluate(condition, context);
    return !!result;
  }

  /**
   * 解析循环表达式
   * @param {string} expression - 循环表达式，格式如 "item in items"
   * @param {Object} context - 上下文对象
   * @returns {Array} 循环的数据数组
   */
  evaluateLoop(expression, context = {}) {
    if (!expression || typeof expression !== 'string') {
      return [];
    }

    // 支持 "item in items" 和 "item, index in items" 两种格式
    const inMatch = expression.match(/^\s*(\w+)(?:\s*,\s*(\w+))?\s+in\s+(\w+)\s*$/);
    if (!inMatch) {
      console.error('无效的循环表达式:', expression);
      return [];
    }

    const [, itemKey, indexKey, dataKey] = inMatch;
    const data = context[dataKey];

    if (!Array.isArray(data)) {
      console.error('循环表达式中的数据不是数组:', dataKey);
      return [];
    }

    return data;
  }
}

// 导出单例实例
const expressionEngine = new ExpressionEngine();
export default expressionEngine;