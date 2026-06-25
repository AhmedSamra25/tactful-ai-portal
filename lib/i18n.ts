// EN/AR label map for the lead form.
// Use a typed state toggle — no i18n library needed.
export type Lang = 'en' | 'ar'

export const labels = {
  en: {
    // Form title
    title:           'Request a Demo',
    subtitle:        'Tell us about your business and we\'ll match you with the right solution',
    // Section headers
    companyInfo:     'Company Information',
    contactInfo:     'Contact Information',
    projectDetails:  'Project Details',
    // Field labels
    companyName:     'Company Name',
    contactName:     'Contact Name',
    email:           'Email Address',
    companySize:     'Company Size',
    industry:        'Industry',
    country:         'Country',
    painPoint:       'Pain Point / Challenge',
    painPointHint:   'Describe the problem you\'re trying to solve',
    interestedProduct: 'Product of Interest',
    expectedBudget:  'Expected Annual Budget',
    urgencyLevel:    'Urgency Level',
    urgencyHint:     'How soon are you looking to implement?',
    // Urgency options
    low:             'Low',
    medium:          'Medium',
    high:            'High',
    // Budget labels
    budgetLabel:     (v: number) => v >= 100000 ? '$100k+' : `$${v.toLocaleString()}`,
    // Submit
    submit:          'Submit Request',
    // Toggle
    toggleLang:      'العربية',
    // Placeholders
    phCompanyName:   'Acme Corporation',
    phContactName:   'John Smith',
    phEmail:         'john@acme.com',
    phPainPoint:     'e.g., High call volume, poor customer satisfaction scores...',
    // Success
    successTitle:    'Request Submitted!',
    successBody:     'Your lead has been received. Our team will be in touch shortly.',
  },
  ar: {
    title:           'طلب عرض تجريبي',
    subtitle:        'أخبرنا عن شركتك وسنجد لك الحل المناسب',
    companyInfo:     'معلومات الشركة',
    contactInfo:     'معلومات التواصل',
    projectDetails:  'تفاصيل المشروع',
    companyName:     'اسم الشركة',
    contactName:     'اسم جهة الاتصال',
    email:           'البريد الإلكتروني',
    companySize:     'حجم الشركة',
    industry:        'القطاع',
    country:         'الدولة',
    painPoint:       'التحدي / المشكلة',
    painPointHint:   'صف المشكلة التي تسعى إلى حلها',
    interestedProduct: 'المنتج المهتم به',
    expectedBudget:  'الميزانية السنوية المتوقعة',
    urgencyLevel:    'مستوى الإلحاح',
    urgencyHint:     'متى تخطط للتطبيق؟',
    low:             'منخفض',
    medium:          'متوسط',
    high:            'مرتفع',
    budgetLabel:     (v: number) => v >= 100000 ? '+100,000$' : `${v.toLocaleString()}$`,
    submit:          'إرسال الطلب',
    toggleLang:      'English',
    phCompanyName:   'شركة الأمثلة',
    phContactName:   'أحمد الراشد',
    phEmail:         'ahmed@company.com',
    phPainPoint:     'مثال: حجم مكالمات مرتفع، انخفاض رضا العملاء...',
    successTitle:    'تم إرسال الطلب!',
    successBody:     'تم استلام طلبك. سيتواصل معك فريقنا قريبًا.',
  },
} as const

export type LabelKey = keyof typeof labels['en']
