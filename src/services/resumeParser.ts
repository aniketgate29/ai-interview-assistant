export interface ParsedResume {
  name: string;
  email: string;
  phone: string;
  text: string;
}

export interface ValidationResult {
  isValid: boolean;
  missingFields: string[];
  suggestions: string;
}

export class ResumeParser {
  static async parseFile(file: File): Promise<ParsedResume> {
    console.log('=== STARTING FILE PARSING ===');
    console.log('File details:', {
      name: file.name,
      type: file.type,
      size: file.size
    });

    try {
      // Read file as text
      const text = await this.readFileAsText(file);
      console.log('Raw text extracted, length:', text.length);
      
      if (!text || text.trim().length === 0) {
        console.log('File appears to be empty or unreadable');
        throw new Error('File is empty or cannot be read');
      }

      console.log('First 500 characters:', text.substring(0, 500));
      
      const result = this.extractInfoFromText(text, file.name);
      console.log('=== PARSING COMPLETED ===');
      console.log('Final result:', result);
      
      return result;
    } catch (error) {
      console.error('File parsing failed:', error);
      return this.getFallbackResume(file.name);
    }
  }

  private static async readFileAsText(file: File): Promise<string> {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      
      reader.onload = (e) => {
        try {
          const result = e.target?.result;
          console.log('FileReader result type:', typeof result);
          
          if (typeof result === 'string') {
            console.log('Successfully read as text, length:', result.length);
            resolve(result);
          } else if (result instanceof ArrayBuffer) {
            console.log('Converting ArrayBuffer to text...');
            const decoder = new TextDecoder('utf-8');
            const text = decoder.decode(result);
            console.log('Converted text length:', text.length);
            resolve(text);
          } else {
            reject(new Error('Unable to read file content'));
          }
        } catch (error) {
          reject(error);
        }
      };
      
      reader.onerror = (e) => {
        console.error('FileReader error event:', e);
        reject(new Error(`Failed to read file: ${file.name}`));
      };
      
      reader.onabort = (e) => {
        reject(new Error('File reading was aborted'));
      };
      
      // Read as binary string first for better compatibility
      reader.readAsText(file, 'UTF-8');
    });
  }

  private static extractInfoFromText(rawText: string, filename: string): ParsedResume {
    console.log('=== EXTRACTING INFORMATION FROM TEXT ===');
    
    if (!rawText || rawText.trim().length === 0) {
      console.log('No text content to extract from');
      return this.getFallbackResume(filename);
    }

    // Clean the text
    const cleanedText = this.cleanText(rawText);
    console.log('Cleaned text length:', cleanedText.length);
    
    if (cleanedText.length < 10) {
      console.log('Text too short after cleaning');
      return this.getFallbackResume(filename);
    }

    console.log('First 200 chars after cleaning:', cleanedText.substring(0, 200));

    // Extract information with multiple strategies
    const name = this.extractNameWithMultipleStrategies(cleanedText, filename);
    const email = this.extractEmailWithMultipleStrategies(cleanedText);
    const phone = this.extractPhoneWithMultipleStrategies(cleanedText);

    console.log('=== EXTRACTION RESULTS ===');
    console.log('Name:', name);
    console.log('Email:', email);
    console.log('Phone:', phone);

    return {
      name: name || '',
      email: email || '',
      phone: phone || '',
      text: cleanedText.substring(0, 5000), // Keep reasonable amount of text
    };
  }

  private static cleanText(text: string): string {
    if (!text) return '';
    
    return text
      .replace(/\r\n/g, '\n')      // Normalize Windows line endings
      .replace(/\r/g, '\n')        // Normalize Mac line endings
      .replace(/\t/g, ' ')         // Replace tabs with spaces
      .replace(/[ ]+/g, ' ')       // Multiple spaces to single space
      .replace(/\n[ ]+/g, '\n')    // Remove spaces after newlines
      .replace(/[ ]+\n/g, '\n')    // Remove spaces before newlines
      .replace(/\n{3,}/g, '\n\n')  // More than 2 newlines to 2 newlines
      .trim();
  }

  private static extractNameWithMultipleStrategies(text: string, filename: string): string {
    console.log('=== EXTRACTING NAME ===');
    
    // Strategy 1: Look in first few lines for obvious name patterns
    const lines = text.split('\n').slice(0, 8);
    console.log('First 8 lines for name extraction:', lines);
    
    for (let i = 0; i < lines.length; i++) {
      const line = lines[i].trim();
      if (line.length < 2) continue;

      // Pattern 1: Simple name pattern (2-3 capitalized words)
      const simpleNamePattern = /^([A-Z][a-z]+(?:\s+[A-Z][a-z]+){1,2})$/;
      const simpleMatch = line.match(simpleNamePattern);
      if (simpleMatch && this.looksLikeName(simpleMatch[1])) {
        console.log(`Found name with simple pattern on line ${i}:`, simpleMatch[1]);
        return simpleMatch[1];
      }

      // Pattern 2: Name with label
      const labeledPattern = /^(?:Name|Full Name|Contact|Candidate)[:\s-]*([A-Z][a-z]+(?:\s+[A-Z][a-z]+){1,2})/i;
      const labeledMatch = line.match(labeledPattern);
      if (labeledMatch && this.looksLikeName(labeledMatch[1])) {
        console.log(`Found name with label on line ${i}:`, labeledMatch[1]);
        return labeledMatch[1];
      }

      // Pattern 3: Any line that looks like a name (not too long, proper capitalization)
      if (line.length <= 50 && this.looksLikeName(line)) {
        console.log(`Line ${i} looks like a name:`, line);
        return line;
      }
    }

    // Strategy 2: Look for name in the entire text with labels
    const fullTextPatterns = [
      /(?:^|\n)(?:Name|Full Name|Contact)[:\s-]*([A-Z][a-z]+(?:\s+[A-Z][a-z]+){1,2})/i,
      /(?:^|\n)(?:Candidate|Applicant)[:\s-]*([A-Z][a-z]+(?:\s+[A-Z][a-z]+){1,2})/i,
    ];

    for (const pattern of fullTextPatterns) {
      const match = text.match(pattern);
      if (match && match[1] && this.looksLikeName(match[1])) {
        console.log('Found name with full-text pattern:', match[1]);
        return match[1];
      }
    }

    // Strategy 3: Extract from filename
    const nameFromFilename = this.extractNameFromFilename(filename);
    if (nameFromFilename) {
      console.log('Using name from filename:', nameFromFilename);
      return nameFromFilename;
    }

    console.log('No name found after all strategies');
    return '';
  }

  private static looksLikeName(text: string): boolean {
    if (!text || text.length < 4 || text.length > 50) return false;
    
    const words = text.split(/\s+/);
    if (words.length < 2 || words.length > 4) return false;
    
    // Check if all words start with capital letters and are reasonable length
    return words.every(word => {
      return word.length >= 2 && 
             word.length <= 20 && 
             /^[A-Z]/.test(word) &&
             /^[A-Za-z\-']+$/.test(word);
    });
  }

  private static extractEmailWithMultipleStrategies(text: string): string {
    console.log('=== EXTRACTING EMAIL ===');
    
    // Basic email regex
    const emailRegex = /[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}/g;
    const allEmails = text.match(emailRegex) || [];
    console.log('All emails found with basic regex:', allEmails);

    // Try labeled patterns first
    const labeledPatterns = [
      /Email[:\s]*([a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,})/gi,
      /E-mail[:\s]*([a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,})/gi,
      /Contact[:\s]*([a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,})/gi,
      /Mail[:\s]*([a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,})/gi,
    ];

    for (const pattern of labeledPatterns) {
      const matches = text.match(pattern);
      if (matches) {
        for (const match of matches) {
          // Extract just the email part
          const emailMatch = match.match(/[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}/);
          if (emailMatch && this.isValidEmail(emailMatch[0])) {
            console.log('Found labeled email:', emailMatch[0]);
            return emailMatch[0];
          }
        }
      }
    }

    // Return first valid email from basic search
    for (const email of allEmails) {
      if (this.isValidEmail(email)) {
        console.log('Using first valid email from basic search:', email);
        return email;
      }
    }

    console.log('No valid email found');
    return '';
  }

  private static extractPhoneWithMultipleStrategies(text: string): string {
    console.log('=== EXTRACTING PHONE ===');
    
    const allNumbers: string[] = [];

    // Indian mobile number patterns
    const indianPatterns = [
      // Standard 10-digit starting with 6-9
      /[6-9]\d{9}/g,
      // With country code variations
      /\+91[\s\-]?[6-9]\d{9}/g,
      /91[\s\-]?[6-9]\d{9}/g,
      // With 0 prefix
      /0[6-9]\d{9}/g,
      // With spaces/dashes
      /[6-9]\d{4}[\s\-]?\d{5}/g,
      /[6-9]\d{2}[\s\-]?\d{4}[\s\-]?\d{4}/g,
    ];

    // Labeled patterns
    const labeledPatterns = [
      /Phone[:\s]*([\+91\s\d\-\(\)]{10,15})/gi,
      /Tel[:\s]*([\+91\s\d\-\(\)]{10,15})/gi,
      /Mobile[:\s]*([\+91\s\d\-\(\)]{10,15})/gi,
      /Contact[:\s]*([\+91\s\d\-\(\)]{10,15})/gi,
      /Telephone[:\s]*([\+91\s\d\-\(\)]{10,15})/gi,
      /Phone No[:\s]*([\+91\s\d\-\(\)]{10,15})/gi,
      /Mob[:\s]*([\+91\s\d\-\(\)]{10,15})/gi,
    ];

    // Search labeled patterns first (more reliable)
    for (const pattern of labeledPatterns) {
      const matches = text.match(pattern);
      if (matches) {
        console.log(`Found ${matches.length} matches with pattern:`, pattern);
        for (const match of matches) {
          // Extract just the number part
          const numberMatch = match.match(/[\d\+][\d\s\-\+\(\)]{9,14}/);
          if (numberMatch) {
            const cleanNumber = this.cleanPhoneNumber(numberMatch[0]);
            if (this.isValidIndianPhone(cleanNumber)) {
              console.log('Found valid labeled phone:', cleanNumber);
              allNumbers.push(cleanNumber);
            }
          }
        }
      }
    }

    // Search general patterns
    for (const pattern of indianPatterns) {
      const matches = text.match(pattern);
      if (matches) {
        console.log(`Found ${matches.length} matches with Indian pattern:`, pattern);
        for (const match of matches) {
          const cleanNumber = this.cleanPhoneNumber(match);
          if (this.isValidIndianPhone(cleanNumber)) {
            console.log('Found valid Indian phone:', cleanNumber);
            allNumbers.push(cleanNumber);
          }
        }
      }
    }

    // Remove duplicates and return first valid
    const uniqueNumbers = this.removeDuplicates(allNumbers);
    console.log('All unique valid phones:', uniqueNumbers);
    
    if (uniqueNumbers.length > 0) {
      const formatted = this.formatIndianPhoneNumber(uniqueNumbers[0]);
      console.log('Using formatted phone:', formatted);
      return formatted;
    }

    console.log('No valid phone numbers found');
    return '';
  }

  private static cleanPhoneNumber(phone: string): string {
    return phone.replace(/[^\d\+]/g, '');
  }

  private static isValidIndianPhone(phone: string): boolean {
    const clean = phone.replace(/[^\d]/g, '');
    
    // Standard 10-digit Indian mobile number
    if (clean.length === 10) {
      const firstDigit = clean.charAt(0);
      return ['6', '7', '8', '9'].includes(firstDigit);
    }
    
    // With country code (91)
    if (clean.length === 12 && clean.startsWith('91')) {
      const firstDigit = clean.charAt(2);
      return ['6', '7', '8', '9'].includes(firstDigit);
    }
    
    // With +91 (13 characters including +)
    if (clean.length === 13 && clean.startsWith('91')) {
      const firstDigit = clean.charAt(2);
      return ['6', '7', '8', '9'].includes(firstDigit);
    }
    
    // With 0 prefix
    if (clean.length === 11 && clean.startsWith('0')) {
      const firstDigit = clean.charAt(1);
      return ['6', '7', '8', '9'].includes(firstDigit);
    }
    
    return false;
  }

  private static isValidEmail(email: string): boolean {
    if (!email) return false;
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return emailRegex.test(email);
  }

  private static extractNameFromFilename(filename: string): string {
    console.log('Extracting name from filename:', filename);
    
    const withoutExt = filename.split('.').slice(0, -1).join('.');
    const cleanName = withoutExt
      .replace(/(resume|cv|curriculum|vitae|_)/gi, ' ')
      .replace(/\s+/g, ' ')
      .trim();

    const words = cleanName.split(' ').filter(word => word.length > 1);
    
    if (words.length >= 2) {
      const formattedName = words
        .map(word => word.charAt(0).toUpperCase() + word.slice(1).toLowerCase())
        .join(' ');
      
      if (this.looksLikeName(formattedName)) {
        return formattedName;
      }
    }
    
    return '';
  }

  private static formatIndianPhoneNumber(phone: string): string {
    const clean = phone.replace(/[^\d]/g, '');
    
    let numberToFormat = clean;
    
    // Remove country code if present
    if (clean.startsWith('91') && clean.length === 12) {
      numberToFormat = clean.substring(2);
    }
    else if (clean.startsWith('0') && clean.length === 11) {
      numberToFormat = clean.substring(1);
    }
    
    // Format as Indian number: XXXX-XXX-XXX
    if (numberToFormat.length === 10) {
      return `${numberToFormat.substring(0, 4)}-${numberToFormat.substring(4, 7)}-${numberToFormat.substring(7)}`;
    }
    
    return phone; // Return original if formatting not possible
  }

  private static getFallbackResume(filename: string): ParsedResume {
    console.log('Using fallback resume data for:', filename);
    
    const nameFromFile = this.extractNameFromFilename(filename);
    
    return {
      name: nameFromFile || '',
      email: '',
      phone: '',
      text: `File: ${filename}\n\nNote: Unable to extract content automatically from this file format. Please enter information manually.`,
    };
  }

  static validateParsedInfo(parsed: ParsedResume): ValidationResult {
    const missingFields: string[] = [];
    const suggestions: string[] = [];

    if (!parsed.name) {
      missingFields.push('name');
      suggestions.push('Name could not be extracted from the resume.');
    }

    if (!parsed.email) {
      missingFields.push('email');
      suggestions.push('Email address not found in the resume.');
    }

    if (!parsed.phone) {
      missingFields.push('phone');
      suggestions.push('Phone number not found in the resume.');
    }

    return {
      isValid: missingFields.length === 0,
      missingFields,
      suggestions: suggestions.join(' ')
    };
  }

  // Helper method to remove duplicates
  private static removeDuplicates(array: string[]): string[] {
    const seen: { [key: string]: boolean } = {};
    return array.filter(item => {
      if (seen[item]) {
        return false;
      }
      seen[item] = true;
      return true;
    });
  }

  // Test method
  static testExtraction(text: string): ParsedResume {
    console.log('=== TESTING EXTRACTION ===');
    console.log('Test text:', text);
    
    const result = this.extractInfoFromText(text, 'test.txt');
    console.log('Test result:', result);
    
    return result;
  }
}