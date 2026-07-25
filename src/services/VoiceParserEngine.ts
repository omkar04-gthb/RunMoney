import { VoiceParseResult, TransactionType } from '../types/expense';

export class VoiceParserEngine {
  /**
   * Converts Devanagari digits (०, १, २, ३...) to standard western digits (0, 1, 2, 3...)
   */
  private static normalizeDigits(text: string): string {
    const devanagariDigits = ['०', '१', '२', '३', '४', '५', '६', '७', '८', '९'];
    let result = text;
    devanagariDigits.forEach((digit, index) => {
      result = result.replace(new RegExp(digit, 'g'), index.toString());
    });
    return result;
  }

  /**
   * Parse numeric value from spoken number words (English, Hindi, Marathi)
   */
  private static parseWordNumbers(lowerText: string): number | null {
    // English number words
    if (lowerText.includes('one thousand') || lowerText.includes('1 thousand')) return 1000;
    if (lowerText.includes('two thousand') || lowerText.includes('2 thousand')) return 2000;
    if (lowerText.includes('five thousand') || lowerText.includes('5 thousand')) return 5000;
    if (lowerText.includes('five hundred') || lowerText.includes('5 hundred')) return 500;
    if (lowerText.includes('four hundred') || lowerText.includes('4 hundred')) return 400;
    if (lowerText.includes('three hundred') || lowerText.includes('3 hundred')) return 300;
    if (lowerText.includes('two hundred') || lowerText.includes('2 hundred')) return 200;
    if (lowerText.includes('one hundred') || lowerText.includes('1 hundred') || lowerText.includes('a hundred')) return 100;

    // Hindi & Marathi number words
    if (lowerText.includes('दोन हजार') || lowerText.includes('दो हजार')) return 2000;
    if (lowerText.includes('पाच हजार') || lowerText.includes('पांच हजार') || lowerText.includes('पाँच हजार')) return 5000;
    if (lowerText.includes('एक हजार') || lowerText.includes('हजार')) return 1000;
    if (lowerText.includes('पाचशे') || lowerText.includes('पांच सौ') || lowerText.includes('पाँच सौ') || lowerText.includes('पाच सौ')) return 500;
    if (lowerText.includes('चारशे') || lowerText.includes('चार सौ')) return 400;
    if (lowerText.includes('तीनशे') || lowerText.includes('तीन सौ')) return 300;
    if (lowerText.includes('दोनशे') || lowerText.includes('दो सौ')) return 200;
    if (lowerText.includes('शंभर') || lowerText.includes('सौ') || lowerText.includes('एकशे') || lowerText.includes('एक सौ')) return 100;
    if (lowerText.includes('पन्नास') || lowerText.includes('पचास')) return 50;
    if (lowerText.includes('ऐंशी') || lowerText.includes('अस्सी')) return 80;
    if (lowerText.includes('साठ')) return 60;
    if (lowerText.includes('चाळीस') || lowerText.includes('चालिस')) return 40;
    if (lowerText.includes('तीस')) return 30;
    if (lowerText.includes('वीस') || lowerText.includes('बीस')) return 20;
    if (lowerText.includes('दहा') || lowerText.includes('दस')) return 10;

    return null;
  }

  /**
   * Extract Date from transcript (Yesterday, Today, etc.)
   */
  private static parseDate(lowerText: string): string {
    const today = new Date();
    if (lowerText.includes('yesterday') || lowerText.includes('काल') || lowerText.includes('कल')) {
      const yesterday = new Date(today);
      yesterday.setDate(yesterday.getDate() - 1);
      return yesterday.toISOString().split('T')[0];
    }
    return today.toISOString().split('T')[0];
  }

  /**
   * Smart Multilingual NLP Parser for English, Hindi (hi-IN), and Marathi (mr-IN)
   */
  public static parseTranscript(rawTranscript: string): VoiceParseResult {
    const cleanedText = this.normalizeDigits(rawTranscript.trim());
    const lowerText = cleanedText.toLowerCase();

    let amount: number | null = null;
    let category = 'Miscellaneous';
    let type: TransactionType = 'expense';
    let description = rawTranscript;
    const missingFields: string[] = [];

    // 1. Detect Transaction Type (Income vs Expense)
    if (
      lowerText.includes('salary') ||
      lowerText.includes('credited') ||
      lowerText.includes('received') ||
      lowerText.includes('income') ||
      lowerText.includes('got paid') ||
      lowerText.includes('पगार') ||
      lowerText.includes('मिळाले') ||
      lowerText.includes('कमाई')
    ) {
      type = 'income';
      category = 'Salary & Income';
    }

    // 2. Extract Amount
    // 2a. Check for explicit currency symbols or terms: ₹500, 500 rupees, 500 रुपये, 500/-, rs 500
    const explicitCurrencyRegex = /(?:₹|\$|€|£|rs\.?|rupees|रुपये|रु)\s*(\d+(?:\.\d{1,2})?)|(\d+(?:\.\d{1,2})?)\s*(?:\/-|rs\.?|rupees|रुपये|रु|\$|€|£)/i;
    const explicitMatch = cleanedText.match(explicitCurrencyRegex);

    if (explicitMatch) {
      const valStr = explicitMatch[1] || explicitMatch[2];
      if (valStr) {
        const parsedVal = parseFloat(valStr);
        if (!isNaN(parsedVal) && parsedVal > 0) {
          amount = parsedVal;
        }
      }
    }

    // 2b. General numeric fallback if no explicit currency symbol attached
    if (!amount) {
      const generalAmountRegex = /\b(\d+(?:\.\d{1,2})?)\b/;
      const generalMatch = cleanedText.match(generalAmountRegex);
      if (generalMatch && generalMatch[1]) {
        const parsedVal = parseFloat(generalMatch[1]);
        if (!isNaN(parsedVal) && parsedVal > 0) {
          amount = parsedVal;
        }
      }
    }

    // 2c. Spoken word number fallback (e.g. "five hundred", "पाचशे रुपये", "दोनशे", "five thousand")
    if (!amount) {
      amount = this.parseWordNumbers(lowerText);
    }

    if (!amount) {
      missingFields.push('amount');
    }

    // 3. Category & Description Extraction
    // Transport / Fuel
    if (
      lowerText.includes('petrol') ||
      lowerText.includes('fuel') ||
      lowerText.includes('diesel') ||
      lowerText.includes('uber') ||
      lowerText.includes('ola') ||
      lowerText.includes('cab') ||
      lowerText.includes('auto') ||
      lowerText.includes('petrol pump') ||
      lowerText.includes('गाडी') ||
      lowerText.includes('पेट्रोल') ||
      lowerText.includes('रिक्षा') ||
      lowerText.includes('प्रवास')
    ) {
      category = 'Transport';
      if (lowerText.includes('petrol') || lowerText.includes('पेट्रोल')) description = 'Petrol';
      else if (lowerText.includes('uber') || lowerText.includes('ola')) description = 'Ride fare (Uber/Ola)';
      else if (lowerText.includes('auto') || lowerText.includes('रिक्षा')) description = 'Auto fare';
      else description = 'Transport';
    } 
    // Food & Dining
    else if (
      lowerText.includes('tea') ||
      lowerText.includes('coffee') ||
      lowerText.includes('food') ||
      lowerText.includes('lunch') ||
      lowerText.includes('dinner') ||
      lowerText.includes('breakfast') ||
      lowerText.includes('snacks') ||
      lowerText.includes('zomato') ||
      lowerText.includes('swiggy') ||
      lowerText.includes('restaurant') ||
      lowerText.includes('chaha') ||
      lowerText.includes('चहा') ||
      lowerText.includes('जेवण') ||
      lowerText.includes('नाश्ता') ||
      lowerText.includes('खाणे') ||
      lowerText.includes('हॉटेल')
    ) {
      category = 'Food & Dining';
      if (lowerText.includes('tea') || lowerText.includes('चहा') || lowerText.includes('chaha')) description = 'Tea & Refreshments';
      else if (lowerText.includes('coffee') || lowerText.includes('कॉफी')) description = 'Coffee';
      else if (lowerText.includes('lunch') || lowerText.includes('नाश्ता')) description = 'Lunch';
      else if (lowerText.includes('dinner') || lowerText.includes('जेवण')) description = 'Dinner';
      else if (lowerText.includes('swiggy') || lowerText.includes('zomato')) description = 'Food Delivery';
      else description = 'Food & Dining';
    }
    // Shopping
    else if (
      lowerText.includes('clothes') ||
      lowerText.includes('shopping') ||
      lowerText.includes('zudio') ||
      lowerText.includes('amazon') ||
      lowerText.includes('flipkart') ||
      lowerText.includes('shoes') ||
      lowerText.includes('कपडे') ||
      lowerText.includes('खरेदी') ||
      lowerText.includes('मॉल')
    ) {
      category = 'Shopping';
      if (lowerText.includes('zudio')) description = 'Zudio Apparel';
      else if (lowerText.includes('amazon')) description = 'Amazon Shopping';
      else if (lowerText.includes('कपडे') || lowerText.includes('clothes')) description = 'Clothes Shopping';
      else description = 'Shopping';
    }
    // Bills & Utilities
    else if (
      lowerText.includes('recharge') ||
      lowerText.includes('wifi') ||
      lowerText.includes('bill') ||
      lowerText.includes('electricity') ||
      lowerText.includes('rent') ||
      lowerText.includes('water') ||
      lowerText.includes('मोबाईल') ||
      lowerText.includes('रिचार्ज') ||
      lowerText.includes('भाडे') ||
      lowerText.includes('लाईट बिल')
    ) {
      category = 'Bills & Utilities';
      if (lowerText.includes('recharge') || lowerText.includes('रिचार्ज')) description = 'Mobile Recharge';
      else if (lowerText.includes('wifi')) description = 'Internet / Wifi Bill';
      else if (lowerText.includes('rent') || lowerText.includes('भाडे')) description = 'House Rent';
      else if (lowerText.includes('electricity') || lowerText.includes('लाईट बिल')) description = 'Electricity Bill';
      else description = 'Bills & Utilities';
    }
    // Health & Fitness
    else if (
      lowerText.includes('medicine') ||
      lowerText.includes('doctor') ||
      lowerText.includes('gym') ||
      lowerText.includes('pharmacy') ||
      lowerText.includes('hospital') ||
      lowerText.includes('औषध') ||
      lowerText.includes('डॉक्टर') ||
      lowerText.includes('दवाखाना')
    ) {
      category = 'Health & Fitness';
      if (lowerText.includes('medicine') || lowerText.includes('औषध')) description = 'Pharmacy / Medicine';
      else if (lowerText.includes('gym')) description = 'Gym Membership';
      else description = 'Health & Fitness';
    }
    // Entertainment
    else if (
      lowerText.includes('movie') ||
      lowerText.includes('cinema') ||
      lowerText.includes('netflix') ||
      lowerText.includes('game') ||
      lowerText.includes('party') ||
      lowerText.includes('चित्रपट') ||
      lowerText.includes('पार्टी')
    ) {
      category = 'Entertainment';
      if (lowerText.includes('movie') || lowerText.includes('चित्रपट')) description = 'Movie Tickets';
      else if (lowerText.includes('netflix')) description = 'Netflix Subscription';
      else description = 'Entertainment';
    }

    const date = this.parseDate(lowerText);

    return {
      amount,
      category,
      description: description || rawTranscript,
      type,
      date,
      confidence: amount ? 0.95 : 0.6,
      rawTranscript,
      isComplete: missingFields.length === 0,
      missingFields
    };
  }
}
