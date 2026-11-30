const c = (term, ar, definition, definitionAr) => ({ id: `starter-${term}`, term, ar, definition, definitionAr, source: 'MedNexus starter deck' });
export const STARTER_DECK = [
  c('Hypertension', 'ارتفاع ضغط الدم', 'Persistently elevated arterial blood pressure.', 'ارتفاع مستمر في ضغط الدم الشرياني.'),
  c('Tachycardia', 'تسرّع القلب', 'A resting heart rate above 100 beats per minute.', 'زيادة معدل ضربات القلب عن 100 نبضة في الدقيقة أثناء الراحة.'),
  c('Myocardial infarction', 'احتشاء عضلة القلب', 'Death of heart muscle caused by a blocked coronary blood supply.', 'موت جزء من عضلة القلب بسبب انسداد التروية الدموية التاجية.'),
  c('Ischemia', 'نقص التروية', 'Reduced blood supply to a tissue, so it gets too little oxygen.', 'نقص وصول الدم إلى نسيج ما فلا يحصل على أكسجين كافٍ.'),
  c('Edema', 'وذمة', 'Swelling caused by excess fluid trapped in body tissues.', 'تورّم ناتج عن تجمّع سوائل زائدة في الأنسجة.'),
  c('Dyspnea', 'ضيق التنفس', 'Difficult or labored breathing; shortness of breath.', 'صعوبة في التنفس أو الشعور بضيق النَّفَس.'),
  c('Anemia', 'فقر الدم', 'A lower than normal number of red blood cells or hemoglobin.', 'انخفاض عدد خلايا الدم الحمراء أو الهيموغلوبين عن المعدل الطبيعي.'),
  c('Hematuria', 'بيلة دموية', 'Presence of blood in the urine.', 'وجود دم في البول.'),
  c('Hypoglycemia', 'نقص سكر الدم', 'Abnormally low level of glucose in the blood.', 'انخفاض غير طبيعي في مستوى الجلوكوز في الدم.'),
  c('Pneumonia', 'التهاب رئوي', 'Inflammation of the lung tissue, usually caused by infection.', 'التهاب في نسيج الرئة غالبًا بسبب عدوى.'),
];
