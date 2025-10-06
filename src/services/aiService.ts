// src/services/aiService.ts

export interface AIEvaluation {
  score: number;
  feedback?: string;
}

export interface Question {
  id: string;
  text: string;
  type: 'easy' | 'medium' | 'hard';
  timeLimit: number;
  category: string;
  keywords: string[];
}

export class AIService {
  private static readonly QUESTION_POOL: Question[] = [
    // Easy Questions
    {
      id: 'easy-1',
      text: "What are React hooks and how do they improve component development?",
      type: 'easy',
      timeLimit: 20,
      category: 'React Fundamentals',
      keywords: ['usestate', 'useeffect', 'function component', 'state', 'lifecycle', 'reusable', 'custom hooks', 'react']
    },
    {
      id: 'easy-2',
      text: "Explain the event loop in JavaScript and how it handles asynchronous operations.",
      type: 'easy',
      timeLimit: 20,
      category: 'JavaScript Core',
      keywords: ['call stack', 'callback queue', 'microtask', 'macrotask', 'settimeout', 'promise', 'async', 'non-blocking', 'javascript']
    },
    {
      id: 'easy-3',
      text: "What is the virtual DOM in React and why is it more efficient?",
      type: 'easy',
      timeLimit: 20,
      category: 'React Performance',
      keywords: ['virtual dom', 'reconciliation', 'diffing algorithm', 'batch update', 'performance', 'real dom', 'efficient', 'react']
    },
    {
      id: 'easy-4',
      text: "Describe the difference between let, const, and var with practical examples.",
      type: 'easy',
      timeLimit: 20,
      category: 'JavaScript Basics',
      keywords: ['block scope', 'function scope', 'hoisting', 'temporal dead zone', 'reassign', 'redeclare', 'immutable', 'javascript']
    },
    {
      id: 'easy-5',
      text: "What are the main differences between functional and class components in React?",
      type: 'easy',
      timeLimit: 20,
      category: 'React Components',
      keywords: ['functional', 'class', 'hooks', 'lifecycle', 'this keyword', 'simpler', 'state management', 'react']
    },

    // Medium Questions
    {
      id: 'medium-1',
      text: "How would you implement JWT authentication in a React and Node.js application?",
      type: 'medium',
      timeLimit: 60,
      category: 'Authentication',
      keywords: ['jwt', 'token', 'authentication', 'authorization', 'localstorage', 'http-only', 'middleware', 'payload', 'security']
    },
    {
      id: 'medium-2',
      text: "Compare different state management solutions in React and when to use each.",
      type: 'medium',
      timeLimit: 60,
      category: 'State Management',
      keywords: ['redux', 'context', 'zustand', 'recoil', 'global state', 'props drilling', 'performance', 'complexity', 'react']
    },
    {
      id: 'medium-3',
      text: "What are the best practices for optimizing React application performance?",
      type: 'medium',
      timeLimit: 60,
      category: 'Performance',
      keywords: ['memo', 'usememo', 'usecallback', 'lazy loading', 'code splitting', 'bundle size', 're-render', 'profiler', 'optimization']
    },
    {
      id: 'medium-4',
      text: "How do you handle error boundaries and error handling in React applications?",
      type: 'medium',
      timeLimit: 60,
      category: 'Error Handling',
      keywords: ['error boundary', 'componentdidcatch', 'fallback', 'try catch', 'error state', 'user experience', 'graceful degradation', 'react']
    },
    {
      id: 'medium-5',
      text: "Explain RESTful API principles and how to design a proper REST API in Node.js.",
      type: 'medium',
      timeLimit: 60,
      category: 'API Design',
      keywords: ['rest', 'http methods', 'stateless', 'resource', 'endpoint', 'status codes', 'json', 'crud operations', 'node.js']
    },

    // Hard Questions
    {
      id: 'hard-1',
      text: "Design a real-time chat application architecture using React and Node.js with scalability considerations.",
      type: 'hard',
      timeLimit: 120,
      category: 'System Design',
      keywords: ['websockets', 'socket.io', 'real-time', 'scalability', 'load balancing', 'database design', 'authentication', 'message queue', 'architecture']
    },
    {
      id: 'hard-2',
      text: "Explain microservices vs monolithic architecture for a large-scale Node.js backend.",
      type: 'hard',
      timeLimit: 120,
      category: 'Architecture',
      keywords: ['microservices', 'monolithic', 'decomposition', 'api gateway', 'database per service', 'deployment', 'fault tolerance', 'team structure', 'scalability']
    },
    {
      id: 'hard-3',
      text: "How would you implement server-side rendering with React and what are the trade-offs?",
      type: 'hard',
      timeLimit: 120,
      category: 'Rendering',
      keywords: ['ssr', 'next.js', 'hydration', 'seo', 'performance', 'server load', 'caching', 'code splitting', 'react']
    },
    {
      id: 'hard-4',
      text: "Design a caching strategy for a high-traffic React application with real-time data.",
      type: 'hard',
      timeLimit: 120,
      category: 'Performance Optimization',
      keywords: ['caching', 'redis', 'cdn', 'service worker', 'cache invalidation', 'stale-while-revalidate', 'memory cache', 'browser cache', 'performance']
    },
    {
      id: 'hard-5',
      text: "How do you handle security vulnerabilities like XSS and CSRF in a full-stack JavaScript application?",
      type: 'hard',
      timeLimit: 120,
      category: 'Security',
      keywords: ['xss', 'csrf', 'cors', 'sanitization', 'content security policy', 'httponly cookies', 'csrf tokens', 'input validation', 'security']
    }
  ];

  static async generateQuestions(): Promise<Question[]> {
    try {
      // Shuffle all questions
      const shuffledQuestions = this.shuffleArray([...this.QUESTION_POOL]);
      
      // Select 2 easy, 2 medium, and 2 hard questions
      const easyQuestions = shuffledQuestions.filter(q => q.type === 'easy').slice(0, 2);
      const mediumQuestions = shuffledQuestions.filter(q => q.type === 'medium').slice(0, 2);
      const hardQuestions = shuffledQuestions.filter(q => q.type === 'hard').slice(0, 2);
      
      const selectedQuestions = [...easyQuestions, ...mediumQuestions, ...hardQuestions];
      
      // Add unique timestamp to IDs to ensure uniqueness
      return selectedQuestions.map((question, index) => ({
        ...question,
        id: `${question.type}-${index + 1}-${Date.now()}`
      }));

    } catch (error) {
      console.error('Failed to generate questions:', error);
      return this.getFallbackQuestions();
    }
  }

  static async evaluateAnswer(question: Question, answer: string): Promise<AIEvaluation> {
    try {
      return this.calculateKeywordScore(question, answer);
    } catch (error) {
      console.error('Failed to evaluate answer:', error);
      // Return a basic evaluation if calculation fails
      return { 
        score: 5, 
        feedback: "Evaluation system temporarily unavailable. Basic score assigned." 
      };
    }
  }

  static async generateSummary(scores: number[]): Promise<string> {
    const averageScore = scores.length > 0 ? scores.reduce((a, b) => a + b, 0) / scores.length : 0;
    
    if (averageScore >= 8) {
      return "Excellent performance! Demonstrates strong understanding of full-stack development concepts with practical insights. Candidate shows great potential for technical roles requiring React.js and Node.js expertise.";
    } else if (averageScore >= 6) {
      return "Good overall performance. Shows solid understanding of core concepts with room for growth in advanced topics. Candidate is capable of handling most development tasks with some guidance.";
    } else if (averageScore >= 4) {
      return "Satisfactory performance. Understands basic concepts but needs improvement in practical application and advanced topics. Additional training and mentorship recommended for technical roles.";
    } else {
      return "Needs significant improvement. Basic understanding is limited and requires substantial development in core full-stack concepts. Extensive training and practical experience needed before technical roles.";
    }
  }

  private static calculateKeywordScore(question: Question, answer: string): AIEvaluation {
    if (!answer || answer.trim().length === 0) {
      return { 
        score: 1, 
        feedback: "No answer provided. Please attempt to answer the question to receive a proper evaluation." 
      };
    }

    const answerLower = answer.toLowerCase();
    const keywords = question.keywords || [];
    
    // Calculate keyword matches
    const matchedKeywords = keywords.filter(keyword => 
      answerLower.includes(keyword.toLowerCase())
    );
    
    const keywordMatchRatio = keywords.length > 0 ? matchedKeywords.length / keywords.length : 0;
    
    // Calculate base score based on keyword matches (0-7 points)
    let baseScore = keywordMatchRatio * 7;
    
    // Quality factors (up to 3 points total)
    let qualityScore = 0;
    
    // Length factor (up to 1 point)
    const wordCount = answer.split(/\s+/).length;
    if (wordCount > 200) qualityScore += 1;
    else if (wordCount > 100) qualityScore += 0.7;
    else if (wordCount > 50) qualityScore += 0.4;
    else if (wordCount > 20) qualityScore += 0.2;
    
    // Structure factor (up to 1 point)
    const sentenceEndings = answer.match(/[.!?]/g);
    const hasParagraphs = answer.includes('\n\n') || answer.split('\n').length > 3;
    const hasGoodStructure = (sentenceEndings && sentenceEndings.length > 3) || hasParagraphs;
    
    if (hasGoodStructure) {
      qualityScore += 1;
    } else if (sentenceEndings && sentenceEndings.length > 1) {
      qualityScore += 0.5;
    }
    
    // Examples and depth factor (up to 1 point)
    const hasExamples = answerLower.includes('example') || answerLower.includes('for instance') || answer.includes('e.g.') || answer.includes('i.e.');
    const hasCodeMention = answerLower.includes('code') || answerLower.includes('function') || answerLower.includes('method');
    const hasExplanation = answerLower.includes('because') || answerLower.includes('reason') || answerLower.includes('why');
    
    if (hasExamples && hasExplanation) {
      qualityScore += 1;
    } else if (hasExamples || hasExplanation) {
      qualityScore += 0.5;
    }
    
    // Difficulty bonus/penalty
    if (question.type === 'easy') {
      baseScore += 0.5; // Easier questions get slight bonus
    } else if (question.type === 'hard') {
      baseScore -= 0.5; // Harder questions are graded more strictly
    }
    
    const totalScore = Math.min(10, baseScore + qualityScore);
    
    // Round to nearest 0.5
    const finalScore = Math.round(totalScore * 2) / 2;
    
    // Generate detailed feedback
    let feedback = "";
    if (finalScore >= 9) {
      feedback = "Outstanding answer! Comprehensive coverage of key concepts with excellent structure and practical examples.";
    } else if (finalScore >= 8) {
      feedback = "Excellent answer covering most key concepts with good examples and clear structure.";
    } else if (finalScore >= 7) {
      feedback = "Very good answer demonstrating solid understanding of the topic with adequate examples.";
    } else if (finalScore >= 6) {
      feedback = "Good answer covering important concepts, could benefit from more depth or specific examples.";
    } else if (finalScore >= 5) {
      feedback = "Average answer touching on key points but missing some important concepts and details.";
    } else if (finalScore >= 4) {
      feedback = "Basic answer that addresses the topic superficially. Needs more technical depth and examples.";
    } else if (finalScore >= 3) {
      feedback = "Limited understanding demonstrated. Answer lacks technical depth and specific concepts.";
    } else {
      feedback = "Minimal attempt. Significant improvement needed in understanding and articulating technical concepts.";
    }
    
    // Add keyword feedback
    const keywordFeedback = keywords.length > 0 
      ? ` Matched ${matchedKeywords.length} out of ${keywords.length} key concepts.`
      : ' Based on answer quality assessment.';
    
    return {
      score: finalScore,
      feedback: feedback + keywordFeedback
    };
  }

  private static shuffleArray<T>(array: T[]): T[] {
    const shuffled = [...array];
    for (let i = shuffled.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]];
    }
    return shuffled;
  }

  private static getFallbackQuestions(): Question[] {
    // Return a diverse fixed set if there's any issue with the main pool
    const fallbackQuestions = [
      this.QUESTION_POOL[0], // easy-1: React hooks
      this.QUESTION_POOL[2], // easy-3: Virtual DOM
      this.QUESTION_POOL[5], // medium-1: JWT authentication
      this.QUESTION_POOL[7], // medium-3: Performance optimization
      this.QUESTION_POOL[10], // hard-1: Real-time chat architecture
      this.QUESTION_POOL[12]  // hard-3: Server-side rendering
    ];
    
    return fallbackQuestions.map((q, i) => ({ 
      ...q, 
      id: `${q.type}-${i + 1}-fallback-${Date.now()}` 
    }));
  }
}