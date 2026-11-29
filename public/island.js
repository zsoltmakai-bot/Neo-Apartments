(()=>{
try{document.documentElement.dataset.theme=localStorage.getItem('neo-appearance')||'dark'}catch{}
const host=document.createElement('aside');
host.className='account-island';
host.innerHTML='<div class="account-bar"><button id="loginMenu" aria-controls="choices" aria-expanded="false">Login</button><button id="languageMenu" aria-controls="choices" aria-label="Languages" aria-expanded="false">EN</button></div><div class="account-panel"><div id="choices" inert><div class="account-items"></div></div></div>';
document.body.append(host);
const login=host.querySelector('#loginMenu'),lang=host.querySelector('#languageMenu'),choices=host.querySelector('#choices'),items=host.querySelector('.account-items');
let mode='',current='EN';
const keys=['Services','Booking','Apartments','About us','Contact','At home in\nBudapest.','Apartment rentals and property management in Budapest. Tell us about your stay or the apartment you own.','Explore our services','What We Do','Our Services','Property Management','Thoughtful, reliable management that protects your property and gives you peace of mind.','Guest Experience','Exceptional hospitality, clear communication and carefully managed stays.','Property Care','Attention to maintenance, presentation and the details that make a property feel like home.','Booking enquiry','Tell us when you’d like to stay in Budapest.','Get in Touch','Budapest rentals','Explore apartments available through Neo.','Contact us for current availability.','Our approach','About Us','Neo Apartments Kft. is a Budapest property management company. We look after apartments and help owners and guests with the practical details of renting in the city.','Talk to Neo','Looking for an apartment or a management partner? Send us the dates or address and tell us what you need.','Your name','Phone number','Email address','Subject','Message','Send message','© 2026 Neo Apartments. All rights reserved.','Login','Partner','Tenant','Employee','Languages'];
const translations={
HU:'Szolgáltatások|Foglalás|Apartmanok|Rólunk|Kapcsolat|Otthon Budapesten.|Apartmankiadás és ingatlankezelés Budapesten. Írjon nekünk tervezett tartózkodásáról vagy ingatlanáról.|Szolgáltatásaink|Tevékenységünk|Szolgáltatásaink|Ingatlankezelés|Megbízható kezelés és gondoskodás az ingatlanáról.|Vendégélmény|Figyelmes vendéglátás és világos kommunikáció.|Ingatlangondozás|Karbantartás és odafigyelés a részletekre.|Foglalási érdeklődés|Mikor szeretne Budapesten megszállni?|Kapcsolatfelvétel|Budapesti szállások|Fedezze fel kiadó apartmanjainkat.|Érdeklődjön az elérhetőségről.|Szemléletünk|Rólunk|A Neo Apartments Kft. budapesti ingatlankezelő cég. Tulajdonosoknak és vendégeknek segítünk a lakáskiadás mindennapjaiban.|Írjon nekünk|Apartmant vagy ingatlankezelőt keres? Küldje el a dátumokat vagy a címet.|Név|Telefonszám|E-mail-cím|Tárgy|Üzenet|Küldés|© 2026 Neo Apartments. Minden jog fenntartva.|Belépés|Partner|Bérlő|Munkatárs|Nyelvek',
DE:'Leistungen|Buchung|Apartments|Über uns|Kontakt|Zuhause in Budapest.|Apartmentvermietung und Immobilienverwaltung in Budapest. Erzählen Sie uns von Ihrem Aufenthalt oder Ihrer Wohnung.|Leistungen entdecken|Unser Angebot|Unsere Leistungen|Immobilienverwaltung|Zuverlässige Betreuung für Ihre Immobilie.|Gästebetreuung|Persönlicher Service und klare Kommunikation.|Objektpflege|Instandhaltung und Liebe zum Detail.|Buchungsanfrage|Wann möchten Sie in Budapest übernachten?|Kontakt aufnehmen|Wohnen in Budapest|Entdecken Sie unsere Apartments.|Fragen Sie nach freien Terminen.|Unser Ansatz|Über uns|Neo Apartments Kft. betreut Wohnungen in Budapest und unterstützt Eigentümer und Gäste bei der Vermietung.|Kontakt zu Neo|Suchen Sie eine Wohnung oder Verwaltung? Senden Sie uns Ihre Reisedaten oder Adresse.|Ihr Name|Telefonnummer|E-Mail-Adresse|Betreff|Nachricht|Nachricht senden|© 2026 Neo Apartments. Alle Rechte vorbehalten.|Login|Partner|Mieter|Mitarbeiter|Sprachen',
CH:'服务|预订|公寓|关于我们|联系|在布达佩斯安家。|布达佩斯公寓租赁与房产管理。欢迎告诉我们您的住宿或房产需求。|了解我们的服务|业务范围|我们的服务|房产管理|可靠、细致的房产管理。|宾客体验|贴心接待与清晰沟通。|房屋养护|用心维护每一处细节。|预订咨询|您计划何时入住布达佩斯？|联系我们|布达佩斯租房|浏览可租公寓。|请咨询当前空房情况。|我们的理念|关于我们|Neo Apartments Kft. 是布达佩斯的房产管理公司，为业主和住客提供租赁支持。|联系 Neo|正在找房或寻找管理伙伴？请发送日期或地址。|姓名|电话号码|电子邮箱|主题|留言|发送留言|© 2026 Neo Apartments。保留所有权利。|登录|合作伙伴|租客|员工|语言',
KR:'서비스|예약|아파트|회사 소개|문의|부다페스트에서 내 집처럼.|부다페스트 아파트 임대 및 부동산 관리. 숙박 일정이나 보유하신 주택에 대해 알려 주세요.|서비스 보기|주요 업무|서비스 안내|부동산 관리|믿을 수 있는 세심한 자산 관리.|게스트 서비스|따뜻한 환대와 명확한 소통.|주택 관리|일상적인 유지보수와 꼼꼼한 관리.|예약 문의|부다페스트 숙박 일정을 알려 주세요.|문의하기|부다페스트 임대|이용 가능한 아파트를 확인하세요.|현재 예약 가능 여부를 문의하세요.|운영 철학|회사 소개|Neo Apartments Kft.는 부다페스트에서 임대 주택을 관리하며 집주인과 게스트를 지원합니다.|Neo에 문의|주택이나 관리 파트너를 찾으시나요? 날짜 또는 주소를 보내 주세요.|이름|전화번호|이메일|제목|메시지|보내기|© 2026 Neo Apartments. 모든 권리 보유.|로그인|파트너|임차인|직원|언어',
RU:'Услуги|Бронирование|Апартаменты|О нас|Контакты|Как дома в Будапеште.|Аренда квартир и управление недвижимостью в Будапеште. Расскажите о поездке или вашей квартире.|Наши услуги|Чем мы занимаемся|Наши услуги|Управление недвижимостью|Надёжный уход за вашей квартирой.|Приём гостей|Гостеприимство и внимательное общение.|Уход за квартирой|Обслуживание и внимание к деталям.|Запрос на бронирование|Когда вы хотите приехать в Будапешт?|Связаться|Аренда в Будапеште|Посмотрите доступные апартаменты.|Уточните доступные даты.|Наш подход|О нас|Neo Apartments Kft. управляет квартирами в Будапеште и помогает собственникам и гостям с вопросами аренды.|Связаться с Neo|Ищете квартиру или управляющую компанию? Укажите даты или адрес.|Имя|Телефон|Электронная почта|Тема|Сообщение|Отправить|© 2026 Neo Apartments. Все права защищены.|Вход|Партнёр|Арендатор|Сотрудник|Языки'};
const flags={HU:'🇭🇺',EN:'🇬🇧',DE:'🇩🇪',CH:'🇨🇳',KR:'🇰🇷',RU:'🇷🇺'};
const languageNames={HU:'Magyar',EN:'English',DE:'Deutsch',CH:'普通话',KR:'한국어',RU:'Русский'};
const codes=['HU','EN','DE','CH','KR','RU'];
const stayLabels={
 "Guest": {
  "HU": "Vendég",
  "DE": "Gast",
  "CH": "住客",
  "KR": "게스트",
  "RU": "Гость"
 },
 "Find your Budapest stay": {
  "HU": "Találja meg budapesti szállását",
  "DE": "Finden Sie Ihre Unterkunft in Budapest",
  "CH": "寻找布达佩斯住宿",
  "KR": "부다페스트 숙소 찾기",
  "RU": "Найдите жильё в Будапеште"
 },
 "Destination or address": {
  "HU": "Úti cél vagy cím",
  "DE": "Reiseziel oder Adresse",
  "CH": "目的地或地址",
  "KR": "목적지 또는 주소",
  "RU": "Район или адрес"
 },
 "Check-in": {
  "HU": "Érkezés",
  "DE": "Anreise",
  "CH": "入住",
  "KR": "체크인",
  "RU": "Заезд"
 },
 "Check-out": {
  "HU": "Távozás",
  "DE": "Abreise",
  "CH": "退房",
  "KR": "체크아웃",
  "RU": "Выезд"
 },
 "Guests": {
  "HU": "Vendégek",
  "DE": "Gäste",
  "CH": "人数",
  "KR": "인원",
  "RU": "Гости"
 },
 "Find apartments": {
  "HU": "Apartmanok keresése",
  "DE": "Apartments suchen",
  "CH": "查找公寓",
  "KR": "숙소 검색",
  "RU": "Найти апартаменты"
 },
 "Short-term": {
  "HU": "Rövid távú",
  "DE": "Kurzzeitmiete",
  "CH": "短租",
  "KR": "단기 임대",
  "RU": "Краткосрочная аренда"
 },
 "Clear search": {
  "HU": "Keresés törlése",
  "DE": "Suche löschen",
  "CH": "清除搜索",
  "KR": "검색 초기화",
  "RU": "Сбросить поиск"
 },
 "Short-term Property Management": {
  "HU": "Rövid távú ingatlankezelés",
  "DE": "Verwaltung von Kurzzeitvermietungen",
  "CH": "短租物业管理",
  "KR": "단기 임대 관리",
  "RU": "Управление краткосрочной арендой"
 },
 "Mid-term Property Management": {
  "HU": "Középtávú ingatlankezelés",
  "DE": "Verwaltung mittelfristiger Vermietungen",
  "CH": "中期租赁管理",
  "KR": "중기 임대 관리",
  "RU": "Управление среднесрочной арендой"
 },
 "Long-term Property Management": {
  "HU": "Hosszú távú ingatlankezelés",
  "DE": "Verwaltung von Langzeitvermietungen",
  "CH": "长租物业管理",
  "KR": "장기 임대 관리",
  "RU": "Управление долгосрочной арендой"
 },
 "Leasing & Tenant Placement": {
  "HU": "Bérbeadás és bérlőközvetítés",
  "DE": "Vermietung und Mietersuche",
  "CH": "出租与租客匹配",
  "KR": "임대 및 세입자 모집",
  "RU": "Сдача жилья и подбор арендаторов"
 },
 "Accommodation & Hotel Classification": {
  "HU": "Szálláshely- és szállodaminősítés",
  "DE": "Klassifizierung von Unterkünften und Hotels",
  "CH": "住宿与酒店评级协助",
  "KR": "숙박시설 및 호텔 등급 심사 지원",
  "RU": "Классификация средств размещения и гостиниц"
 },
 "Choose a home here, then check live availability and prices on its booking platform.": {
  "HU": "Válasszon apartmant, majd ellenőrizze az aktuális árakat és a szabad időpontokat a foglalási oldalon.",
  "DE": "Wählen Sie ein Apartment und prüfen Sie Preise und Verfügbarkeit auf der Buchungsplattform.",
  "CH": "选择公寓后，可在预订平台查看实时房态和价格。",
  "KR": "숙소를 선택한 뒤 예약 플랫폼에서 실시간 예약 가능 여부와 요금을 확인하세요.",
  "RU": "Выберите квартиру и проверьте свободные даты и цены на платформе бронирования."
 },
 "From the first listing photo to the last checkout, we manage pricing, guest messages, cleaning and maintenance. Your monthly statement brings bookings, costs and payouts together.": {
  "HU": "A hirdetés első fotójától az utolsó kijelentkezésig gondoskodunk az árazásról, a vendégüzenetekről, a takarításról és a karbantartásról. A havi elszámolásban együtt láthatók a foglalások, a költségek és a kifizetések.",
  "DE": "Vom ersten Inseratsfoto bis zur Abreise kümmern wir uns um Preise, Gästenachrichten, Reinigung und Wartung. Die Monatsabrechnung führt Buchungen, Kosten und Auszahlungen zusammen.",
  "CH": "从拍摄房源照片到客人退房，我们负责定价、宾客沟通、清洁和维护。每月的结算单清楚列出预订、成本和款项。",
  "KR": "숙소 사진 촬영부터 체크아웃까지 요금 책정, 게스트 문의, 청소와 유지보수를 관리합니다. 월별 정산서에서 예약, 비용, 지급액을 한눈에 확인할 수 있습니다.",
  "RU": "От первой фотографии объявления до выезда гостей мы занимаемся ценами, перепиской, уборкой и ремонтом. В ежемесячном отчёте собраны бронирования, расходы и выплаты."
 },
 "For guests spending a few months in Budapest, we coordinate furnished stays, utilities, move-in and ongoing support. Owners have one point of contact between tenancies.": {
  "HU": "A több hónapra Budapestre érkező vendégeknek bútorozott lakást, beköltözési segítséget és folyamatos támogatást biztosítunk. A közüzemi ügyeket is intézzük, a tulajdonosok pedig két bérlet között is ugyanahhoz a kapcsolattartóhoz fordulhatnak.",
  "DE": "Für mehrmonatige Aufenthalte in Budapest koordinieren wir möbliertes Wohnen, Nebenkosten, Einzug und laufende Betreuung. Eigentümer haben auch zwischen zwei Mietverhältnissen eine feste Ansprechperson.",
  "CH": "为在布达佩斯居住数月的客人，我们安排带家具的住所，协助入住、处理水电事务并提供持续支持。租约交替期间，业主也有固定联系人。",
  "KR": "부다페스트에서 몇 달간 지내는 분들을 위해 가구가 갖춰진 숙소, 공과금, 입주와 생활 지원을 조율합니다. 임대가 바뀌는 동안에도 소유주는 같은 담당자와 소통합니다.",
  "RU": "Для тех, кто приезжает в Будапешт на несколько месяцев, мы организуем проживание с мебелью, коммунальные услуги, заселение и поддержку. У собственника остаётся один контакт и между договорами."
 },
 "We handle day-to-day tenant communication, rent tracking, inspections and repairs, and keep owners informed throughout the tenancy.": {
  "HU": "Tartjuk a kapcsolatot a bérlőkkel, nyomon követjük a bérleti díjakat, megszervezzük a szemléket és a javításokat. A tulajdonost a bérlet teljes ideje alatt tájékoztatjuk.",
  "DE": "Wir übernehmen den Kontakt mit den Mietern, prüfen Mieteingänge und organisieren Begehungen und Reparaturen. Eigentümer bleiben während der gesamten Mietzeit informiert.",
  "CH": "我们负责日常租客沟通、租金跟进、房屋检查和维修，并在整个租期内向业主通报情况。",
  "KR": "세입자와의 일상적인 소통, 임대료 확인, 정기 점검과 수리를 맡고 임대 기간 내내 소유주에게 상황을 알려드립니다.",
  "RU": "Мы общаемся с жильцами, отслеживаем арендные платежи, организуем осмотры и ремонт и держим собственника в курсе на протяжении всей аренды."
 },
 "We prepare the listing, arrange viewings, review applications with you and coordinate the lease and handover. You choose the tenant.": {
  "HU": "Elkészítjük a hirdetést, megszervezzük a megtekintéseket, együtt áttekintjük a jelentkezéseket, majd egyeztetjük a szerződést és az átadást. A bérlőt Ön választja ki.",
  "DE": "Wir erstellen das Inserat, organisieren Besichtigungen, besprechen die Bewerbungen mit Ihnen und koordinieren Vertrag und Übergabe. Sie wählen den Mieter.",
  "CH": "我们制作房源信息、安排看房，与您一同审核申请，并协调签约和交接。租客由您决定。",
  "KR": "매물 등록과 방문 일정을 준비하고, 신청서를 함께 검토하며 계약과 인도를 조율합니다. 세입자는 소유주가 직접 선택합니다.",
  "RU": "Мы готовим объявление, организуем показы, вместе с вами рассматриваем заявки и согласуем договор и передачу ключей. Арендатора выбираете вы."
 },
 "We help accommodation providers prepare for Hungary’s classification process, from reviewing the criteria and gathering documents to preparing the property for inspection.": {
  "HU": "Segítünk a hazai szálláshely-minősítésre való felkészülésben: áttekintjük a követelményeket, összegyűjtjük a dokumentumokat, és felkészítjük a szálláshelyet a helyszíni ellenőrzésre.",
  "DE": "Wir unterstützen Gastgeber bei der Vorbereitung auf die ungarische Klassifizierung: von den Kriterien und Unterlagen bis zur Besichtigung vor Ort.",
  "CH": "我们协助住宿经营者准备匈牙利的住宿评级，从核对标准、整理文件到准备现场检查。",
  "KR": "헝가리 숙박시설 등급 심사를 준비하는 운영자를 위해 기준 검토, 서류 준비, 현장 점검 대비를 지원합니다.",
  "RU": "Мы помогаем подготовиться к венгерской классификации средств размещения: разобраться в критериях, собрать документы и подготовить объект к проверке."
 },
 "Our roots are in Hungarian hotels and hospitality. Over 15 years, we’ve learned what makes a stay work: a clear arrival message, a spotless room and someone who answers when plans change. At Neo Apartments, we pair that experience with pricing tools, automated operations and clear owner reporting. Guests spend less time sorting out details, and owners can see what drives occupancy, costs and income.": {
  "HU": "Tizenöt év tapasztalatát hozzuk a magyar szállodaiparból és vendéglátásból. Tudjuk, mennyit számít egy érthető érkezési útmutató, egy makulátlan szoba vagy egy gyors válasz, amikor változik a terv. A Neo Apartmentsnél ezt a tapasztalatot árazási eszközökkel, automatizált folyamatokkal és átlátható tulajdonosi elszámolással ötvözzük. A vendégeknek kevesebb a szerveznivalójuk, a tulajdonosok pedig látják, mi alakítja a kihasználtságot, a költségeket és a bevételt.",
  "DE": "Unsere Wurzeln liegen in der ungarischen Hotellerie und Gastronomie. In 15 Jahren haben wir gelernt, worauf es ankommt: klare Anreiseinfos, ein makelloses Zimmer und eine schnelle Antwort, wenn sich Pläne ändern. Diese Erfahrung verbinden wir mit Preissteuerung, automatisierten Abläufen und verständlichen Abrechnungen. Gäste haben weniger zu organisieren und Eigentümer sehen, was Auslastung, Kosten und Ertrag beeinflusst.",
  "CH": "我们在匈牙利酒店与餐旅行业深耕了十五年。清楚的入住说明、一尘不染的房间，以及行程有变时及时的答复，都是良好体验的关键。Neo Apartments 将这些经验与定价工具、自动化运营和清晰的业主报表结合，让客人少操心，也让业主了解入住率、成本与收入背后的原因。",
  "KR": "저희의 출발점은 헝가리의 호텔과 접객 현장입니다. 15년간 쌓은 경험을 통해 명확한 도착 안내, 깨끗한 객실, 계획이 달라질 때의 빠른 응답이 얼마나 중요한지 배웠습니다. Neo Apartments는 이 경험에 요금 관리 도구, 운영 자동화, 투명한 소유주 보고서를 더합니다. 게스트의 번거로움은 줄고 소유주는 가동률과 비용, 수익의 흐름을 파악할 수 있습니다.",
  "RU": "Наши корни — в гостиничной индустрии и сфере гостеприимства Венгрии. За 15 лет мы поняли, как важны понятные инструкции к приезду, безупречно чистая комната и быстрый ответ, когда планы меняются. В Neo Apartments этот опыт дополняют инструменты ценообразования, автоматизация и понятная отчётность. У гостей меньше хлопот, а собственники видят, от чего зависят загрузка, расходы и доход."
 },
 "A balcony opens up this colourful city apartment, with room to spread out between two bedrooms and a separate living area.": {
  "HU": "Ez a színes belvárosi lakás két hálószobával, külön nappalival és erkéllyel kínál tágas teret.",
  "DE": "Zwei Schlafzimmer, ein separates Wohnzimmer und ein Balkon bieten viel Platz in dieser farbenfrohen Stadtwohnung.",
  "CH": "这套色彩明快的市区公寓设有阳台、两间卧室和独立客厅，空间宽敞。",
  "KR": "발코니와 침실 두 개, 독립된 거실을 갖춘 다채로운 도심 아파트입니다.",
  "RU": "Яркая городская квартира с балконом, двумя спальнями и отдельной гостиной."
 },
 "A river-facing apartment near Margaret Bridge, with two bedrooms, a full kitchen and a dining area for shared meals.": {
  "HU": "A Margit híd közelében fekvő, Dunára néző lakásban két hálószoba, teljesen felszerelt konyha és közös étkezésekhez kialakított étkező várja.",
  "DE": "Eine Wohnung mit Flussblick nahe der Margaretenbrücke, mit zwei Schlafzimmern, voll ausgestatteter Küche und Essbereich.",
  "CH": "公寓靠近玛格丽特桥，面朝多瑙河，设有两间卧室、设备齐全的厨房和用餐区。",
  "KR": "머르기트 다리 근처의 강 전망 아파트로, 침실 두 개와 완비된 주방, 함께 식사하기 좋은 공간이 있습니다.",
  "RU": "Квартира с видом на Дунай у моста Маргит, с двумя спальнями, полноценной кухней и обеденной зоной."
 },
 "Step onto the terrace for views across the river. Inside, a separate living room and a kitchen with a dishwasher make longer visits comfortable.": {
  "HU": "A teraszról a Dunára nyílik kilátás. A külön nappali és a mosogatógéppel felszerelt konyha hosszabb tartózkodásra is kényelmessé teszi a lakást.",
  "DE": "Von der Terrasse blicken Sie über den Fluss. Ein separates Wohnzimmer und die Küche mit Geschirrspüler machen auch längere Aufenthalte bequem.",
  "CH": "在露台上可以眺望多瑙河。独立客厅与配有洗碗机的厨房也适合长住。",
  "KR": "테라스에서 강을 감상할 수 있습니다. 별도 거실과 식기세척기를 갖춘 주방 덕분에 장기 체류도 편안합니다.",
  "RU": "С террасы открывается вид на реку. Отдельная гостиная и кухня с посудомоечной машиной удобны и для длительного проживания."
 },
 "Two bedrooms and a washer and dryer make an easy base near Parliament and Liberty Square.": {
  "HU": "Két hálószoba, mosógép és szárítógép teszi kényelmessé az itt-tartózkodást a Parlament és a Szabadság tér közelében.",
  "DE": "Zwei Schlafzimmer sowie Waschmaschine und Trockner bieten Komfort nahe dem Parlament und dem Freiheitsplatz.",
  "CH": "公寓靠近国会大厦和自由广场，配有两间卧室、洗衣机和烘干机。",
  "KR": "국회의사당과 자유 광장 근처에 있으며 침실 두 개, 세탁기와 건조기를 갖췄습니다.",
  "RU": "Две спальни, стиральная и сушильная машины рядом с Парламентом и площадью Свободы."
 },
 "A bright living room and two bathrooms in a historic building within walking distance of Parliament and the Basilica.": {
  "HU": "Világos nappali és két fürdőszoba egy történelmi épületben, ahonnan a Parlament és a Bazilika is könnyen elérhető gyalog.",
  "DE": "Helles Wohnzimmer und zwei Bäder in einem historischen Gebäude, nur einen Spaziergang vom Parlament und der Basilika entfernt.",
  "CH": "公寓坐落在历史建筑中，拥有明亮的客厅和两间浴室，步行可达国会大厦与圣殿。",
  "KR": "역사적인 건물 안에 밝은 거실과 욕실 두 개가 있습니다. 국회의사당과 대성당까지 걸어갈 수 있습니다.",
  "RU": "Светлая гостиная и две ванные комнаты в историческом здании. До Парламента и базилики можно дойти пешком."
 },
 "Start the morning with a Nespresso in the kitchen, then walk to cafés and Parliament from this compact city retreat.": {
  "HU": "Kezdje a reggelt egy Nespressóval a konyhában, majd sétáljon el a környék kávézóihoz és a Parlamenthez.",
  "DE": "Beginnen Sie den Morgen mit einem Nespresso in der Küche. Cafés und das Parlament erreichen Sie von diesem kompakten Studio aus zu Fuß.",
  "CH": "早晨在厨房泡杯 Nespresso 咖啡，再从这间小巧的公寓步行前往附近的咖啡馆和国会大厦。",
  "KR": "아침에는 주방에서 네스프레소를 즐기고, 아담한 숙소에서 가까운 카페와 국회의사당까지 걸어 보세요.",
  "RU": "Начните утро с чашки Nespresso на кухне, а затем прогуляйтесь от этой уютной студии до кафе и Парламента."
 },
 "A separate bedroom, air-conditioned living area and full kitchen close to the river and central transport connections.": {
  "HU": "Külön hálószoba, légkondicionált nappali és jól felszerelt konyha a Duna és a belvárosi közlekedési csomópontok közelében.",
  "DE": "Separates Schlafzimmer, klimatisierter Wohnbereich und voll ausgestattete Küche nahe der Donau und zentraler Verkehrsanbindungen.",
  "CH": "公寓靠近多瑙河和市中心交通站点，设有独立卧室、空调客厅和设备齐全的厨房。",
  "KR": "별도 침실, 에어컨이 있는 거실, 완비된 주방이 있으며 강변과 도심 교통편이 가깝습니다.",
  "RU": "Отдельная спальня, гостиная с кондиционером и полноценная кухня рядом с рекой и остановками транспорта."
 },
 "Floor-to-ceiling windows and a glass-partitioned bedroom bring light into this apartment near Deák Ferenc tér.": {
  "HU": "A Deák Ferenc tér közelében a padlótól mennyezetig érő ablakok és az üvegfallal leválasztott hálószoba teszik világossá a lakást.",
  "DE": "Bodentiefe Fenster und eine gläserne Schlafzimmertrennwand bringen Licht in die Wohnung nahe dem Deák Ferenc tér.",
  "CH": "公寓靠近戴阿克·费伦茨广场，落地窗和玻璃隔断卧室让室内光线充足。",
  "KR": "데아크 페렌츠 광장 근처에 있으며 통창과 유리로 분리된 침실 덕분에 채광이 좋습니다.",
  "RU": "Окна в пол и стеклянная перегородка спальни наполняют светом квартиру возле площади Деака Ференца."
 },
 "A walk-in shower, full kitchen and tall windows in a studio between central cafés and the Basilica.": {
  "HU": "Magas ablakok, jól felszerelt konyha és küszöb nélküli zuhanyzó egy stúdióban, a belvárosi kávézók és a Bazilika között.",
  "DE": "Hohe Fenster, eine voll ausgestattete Küche und eine begehbare Dusche in einem Studio zwischen Cafés und Basilika.",
  "CH": "这间单间公寓位于市中心咖啡馆与圣殿之间，配有步入式淋浴间、完整厨房和高窗。",
  "KR": "도심 카페와 대성당 사이에 있는 스튜디오로, 워크인 샤워실, 완비된 주방과 높은 창문이 있습니다.",
  "RU": "Студия между центральными кафе и базиликой, с высокими окнами, кухней и душевой без порога."
 },
 "Warm wood and a loft sleeping area give this high-ceilinged studio its character, just off Váci utca.": {
  "HU": "A Váci utca mellett található, nagy belmagasságú stúdió hangulatát a meleg faárnyalatok és a galérián kialakított hálórész adják.",
  "DE": "Warme Holztöne und ein Schlafloft prägen dieses Studio mit hohen Decken gleich neben der Váci utca.",
  "CH": "这间挑高单间公寓靠近瓦茨街，温暖的木质装饰与阁楼睡眠区营造出独特氛围。",
  "KR": "바치 거리 바로 옆에 있는 높은 천장의 스튜디오입니다. 따뜻한 목재와 복층 침실 공간이 특징입니다.",
  "RU": "Высокие потолки, тёплое дерево и спальная антресоль придают характер этой студии рядом с улицей Ваци."
 },
 "Exclusive Colourful Flat in the City": {
  "HU": "Exkluzív színes lakás a belvárosban",
  "DE": "Exklusive farbenfrohe Stadtwohnung",
  "CH": "市中心缤纷精品公寓",
  "KR": "도심 컬러풀 아파트",
  "RU": "Яркая квартира в центре"
 },
 "Budapest Danube Panorama Apartment": {
  "HU": "Budapest Duna Panoráma Apartman",
  "DE": "Budapest Apartment mit Donaupanorama",
  "CH": "布达佩斯多瑙河全景公寓",
  "KR": "부다페스트 다뉴브 파노라마 아파트",
  "RU": "Будапештские апартаменты с панорамой Дуная"
 },
 "Gellert Danube Panorama Apartment": {
  "HU": "Gellért Duna Panoráma Apartman",
  "DE": "Gellért Apartment mit Donaupanorama",
  "CH": "盖勒特多瑙河全景公寓",
  "KR": "겔레르트 다뉴브 파노라마 아파트",
  "RU": "Апартаменты «Геллерт» с панорамой Дуная"
 },
 "Luxury Parliament Suite": {
  "HU": "Luxuslakosztály a Parlamentnél",
  "DE": "Luxussuite am Parlament",
  "CH": "国会大厦豪华套房",
  "KR": "국회의사당 럭셔리 스위트",
  "RU": "Люкс у Парламента"
 },
 "Deluxe Parliament Suite": {
  "HU": "Deluxe lakosztály a Parlamentnél",
  "DE": "Deluxe-Suite am Parlament",
  "CH": "国会大厦精选套房",
  "KR": "국회의사당 디럭스 스위트",
  "RU": "Люкс «Делюкс» у Парламента"
 },
 "Deluxe Parliament Studio": {
  "HU": "Deluxe stúdió a Parlamentnél",
  "DE": "Deluxe-Studio am Parlament",
  "CH": "国会大厦精选单间公寓",
  "KR": "국회의사당 디럭스 스튜디오",
  "RU": "Студия «Делюкс» у Парламента"
 },
 "Deluxe Parliament Apartment": {
  "HU": "Deluxe apartman a Parlamentnél",
  "DE": "Deluxe-Apartment am Parlament",
  "CH": "国会大厦精选公寓",
  "KR": "국회의사당 디럭스 아파트",
  "RU": "Апартаменты «Делюкс» у Парламента"
 },
 "White Boat Apartments BLUE": {
  "HU": "Fehér Hajó apartmanok – Kék",
  "DE": "White Boat Apartments – Blau",
  "CH": "白船公寓·蓝",
  "KR": "화이트 보트 블루 아파트",
  "RU": "Апартаменты «Белый корабль» — синие"
 },
 "White Boat Studio": {
  "HU": "Fehér Hajó stúdió",
  "DE": "White Boat Studio-Apartment",
  "CH": "白船单间公寓",
  "KR": "화이트 보트 스튜디오",
  "RU": "Студия «Белый корабль»"
 },
 "Fashion Studio House": {
  "HU": "Fashion stúdióház",
  "DE": "Fashion-Studiohaus",
  "CH": "时尚阁楼公寓",
  "KR": "패션 스튜디오 하우스",
  "RU": "Студия «Фэшн»"
 },
 "Budapest · Károly körút 23": {
  "HU": "Budapest · Károly körút 23",
  "DE": "Budapest · Károly körút 23",
  "CH": "布达佩斯 · Károly körút 23",
  "KR": "부다페스트 · Károly körút 23",
  "RU": "Будапешт · Károly körút 23"
 },
 "4 guests · 2 bedrooms · 85 m²": {
  "HU": "4 fő · 2 hálószoba · 85 m²",
  "DE": "4 Gäste · 2 Schlafzimmer · 85 m²",
  "CH": "4 位客人 · 2 间卧室 · 85 m²",
  "KR": "게스트 4명 · 침실 2개 · 85 m²",
  "RU": "4 гостя · 2 спальни · 85 m²"
 },
 "Budapest · Szent István körút 2": {
  "HU": "Budapest · Szent István körút 2",
  "DE": "Budapest · Szent István körút 2",
  "CH": "布达佩斯 · Szent István körút 2",
  "KR": "부다페스트 · Szent István körút 2",
  "RU": "Будапешт · Szent István körút 2"
 },
 "6 guests · 2 bedrooms · 95 m²": {
  "HU": "6 fő · 2 hálószoba · 95 m²",
  "DE": "6 Gäste · 2 Schlafzimmer · 95 m²",
  "CH": "6 位客人 · 2 间卧室 · 95 m²",
  "KR": "게스트 6명 · 침실 2개 · 95 m²",
  "RU": "6 гостей · 2 спальни · 95 m²"
 },
 "Budapest · Bartók Béla út 1": {
  "HU": "Budapest · Bartók Béla út 1",
  "DE": "Budapest · Bartók Béla út 1",
  "CH": "布达佩斯 · Bartók Béla út 1",
  "KR": "부다페스트 · Bartók Béla út 1",
  "RU": "Будапешт · Bartók Béla út 1"
 },
 "4 guests · 1 bedroom · 70 m²": {
  "HU": "4 fő · 1 hálószoba · 70 m²",
  "DE": "4 Gäste · 1 Schlafzimmer · 70 m²",
  "CH": "4 位客人 · 1 间卧室 · 70 m²",
  "KR": "게스트 4명 · 침실 1개 · 70 m²",
  "RU": "4 гостя · 1 спальня · 70 m²"
 },
 "Budapest · Szabadság tér area": {
  "HU": "Budapest · Szabadság tér környéke",
  "DE": "Budapest · Nähe Szabadság tér",
  "CH": "布达佩斯 · 自由广场附近",
  "KR": "부다페스트 · 자유 광장 인근",
  "RU": "Будапешт · район площади Свободы"
 },
 "4 guests · 2 bedrooms · 2.5 baths": {
  "HU": "4 fő · 2 hálószoba · 2 és fél fürdőszoba",
  "DE": "4 Gäste · 2 Schlafzimmer · 2,5 Bäder",
  "CH": "4 位客人 · 2 间卧室 · 2.5 间卫浴",
  "KR": "게스트 4명 · 침실 2개 · 욕실 2.5개",
  "RU": "4 гостя · 2 спальни · 2 ванные и гостевой туалет"
 },
 "Budapest · Nádor utca 26": {
  "HU": "Budapest · Nádor utca 26",
  "DE": "Budapest · Nádor utca 26",
  "CH": "布达佩斯 · Nádor utca 26",
  "KR": "부다페스트 · Nádor utca 26",
  "RU": "Будапешт · Nádor utca 26"
 },
 "4 guests · 2 bedrooms · 2 baths": {
  "HU": "4 fő · 2 hálószoba · 2 fürdőszoba",
  "DE": "4 Gäste · 2 Schlafzimmer · 2 Bäder",
  "CH": "4 位客人 · 2 间卧室 · 2 间浴室",
  "KR": "게스트 4명 · 침실 2개 · 욕실 2개",
  "RU": "4 гостя · 2 спальни · 2 ванные"
 },
 "Budapest · District V · Parliament area": {
  "HU": "Budapest · V. kerület · Parlament környéke",
  "DE": "Budapest · V. Bezirk · Parlamentsviertel",
  "CH": "布达佩斯 · 第五区 · 国会大厦附近",
  "KR": "부다페스트 · 5구 · 국회의사당 인근",
  "RU": "Будапешт · V район · у Парламента"
 },
 "2 guests · 1 bedroom · 1 bath": {
  "HU": "2 fő · 1 hálószoba · 1 fürdőszoba",
  "DE": "2 Gäste · 1 Schlafzimmer · 1 Bad",
  "CH": "2 位客人 · 1 间卧室 · 1 间浴室",
  "KR": "게스트 2명 · 침실 1개 · 욕실 1개",
  "RU": "2 гостя · 1 спальня · 1 ванная"
 },
 "Budapest · Parliament & Danube area": {
  "HU": "Budapest · Parlament és Duna-part",
  "DE": "Budapest · Parlament und Donauufer",
  "CH": "布达佩斯 · 国会大厦与多瑙河畔",
  "KR": "부다페스트 · 국회의사당과 다뉴브 강변",
  "RU": "Будапешт · у Парламента и набережной Дуная"
 },
 "4 guests · 1 bedroom · 1 bath": {
  "HU": "4 fő · 1 hálószoba · 1 fürdőszoba",
  "DE": "4 Gäste · 1 Schlafzimmer · 1 Bad",
  "CH": "4 位客人 · 1 间卧室 · 1 间浴室",
  "KR": "게스트 4명 · 침실 1개 · 욕실 1개",
  "RU": "4 гостя · 1 спальня · 1 ванная"
 },
 "Budapest · Fehér Hajó utca 8": {
  "HU": "Budapest · Fehér Hajó utca 8",
  "DE": "Budapest · Fehér Hajó utca 8",
  "CH": "布达佩斯 · Fehér Hajó utca 8",
  "KR": "부다페스트 · Fehér Hajó utca 8",
  "RU": "Будапешт · Fehér Hajó utca 8"
 },
 "Budapest · Deák Ferenc tér area": {
  "HU": "Budapest · Deák Ferenc tér környéke",
  "DE": "Budapest · Nähe Deák Ferenc tér",
  "CH": "布达佩斯 · 戴阿克·费伦茨广场附近",
  "KR": "부다페스트 · 데아크 페렌츠 광장 인근",
  "RU": "Будапешт · район площади Деака Ференца"
 },
 "2 guests · Studio · 1 bath": {
  "HU": "2 fő · Stúdió · 1 fürdőszoba",
  "DE": "2 Gäste · Studio · 1 Bad",
  "CH": "2 位客人 · 单间 · 1 间浴室",
  "KR": "게스트 2명 · 스튜디오 · 욕실 1개",
  "RU": "2 гостя · студия · 1 ванная"
 },
 "Budapest · Párizsi utca 1": {
  "HU": "Budapest · Párizsi utca 1",
  "DE": "Budapest · Párizsi utca 1",
  "CH": "布达佩斯 · Párizsi utca 1",
  "KR": "부다페스트 · Párizsi utca 1",
  "RU": "Будапешт · Párizsi utca 1"
 },
 "4 guests · Loft sleeping area · 1 bath": {
  "HU": "4 fő · Galériás hálórész · 1 fürdőszoba",
  "DE": "4 Gäste · Schlafloft · 1 Bad",
  "CH": "4 位客人 · 阁楼睡眠区 · 1 间浴室",
  "KR": "게스트 4명 · 복층 침실 · 욕실 1개",
  "RU": "4 гостя · спальная антресоль · 1 ванная"
 },
 "View on Airbnb": {
  "HU": "Megtekintés: Airbnb",
  "DE": "Auf Airbnb ansehen",
  "CH": "在 Airbnb 查看",
  "KR": "Airbnb에서 보기",
  "RU": "Посмотреть на Airbnb"
 },
 "View on Booking.com": {
  "HU": "Megtekintés: Booking.com",
  "DE": "Auf Booking.com ansehen",
  "CH": "在 Booking.com 查看",
  "KR": "Booking.com에서 보기",
  "RU": "Посмотреть на Booking.com"
 },
 "Budapest, street or apartment": {
  "HU": "Budapest, utca vagy apartman",
  "DE": "Budapest, Straße oder Apartment",
  "CH": "布达佩斯、街道或公寓",
  "KR": "부다페스트, 거리 또는 숙소",
  "RU": "Будапешт, улица или квартира"
 },
 "No matching apartments. Try another area or guest count.": {
  "HU": "Nincs találat. Próbáljon másik környéket vagy létszámot.",
  "DE": "Keine passenden Apartments. Versuchen Sie eine andere Gegend oder Gästezahl.",
  "CH": "没有符合条件的公寓，请更换区域或人数。",
  "KR": "조건에 맞는 숙소가 없습니다. 지역이나 인원수를 변경해 보세요.",
  "RU": "Ничего не найдено. Измените район или число гостей."
 },
 "Matches:": {
  "HU": "Találatok száma:",
  "DE": "Passende Apartments:",
  "CH": "符合条件的公寓：",
  "KR": "검색된 숙소 수:",
  "RU": "Найдено вариантов:"
 },
 "Preview only — your enquiry has not been sent.": {
  "HU": "Előnézet – az üzenet nem lett elküldve.",
  "DE": "Vorschau – Ihre Anfrage wurde nicht gesendet.",
  "CH": "此为预览，您的咨询尚未发送。",
  "KR": "미리보기입니다. 문의가 전송되지 않았습니다.",
  "RU": "Предпросмотр — запрос не отправлен."
 },
 "Main navigation": {
  "HU": "Főmenü",
  "DE": "Hauptnavigation",
  "CH": "主导航",
  "KR": "주 메뉴",
  "RU": "Главная навигация"
 },
 "Neo Apartments home": {
  "HU": "Neo Apartments kezdőlap",
  "DE": "Neo Apartments Startseite",
  "CH": "Neo Apartments 首页",
  "KR": "Neo Apartments 홈",
  "RU": "Главная страница Neo Apartments"
 }
};
Object.assign(stayLabels,{
 "Sending…": {
  "HU": "Küldés…",
  "DE": "Wird gesendet…",
  "CH": "正在发送…",
  "KR": "전송 중…",
  "RU": "Отправка…"
 },
 "Thank you. Your enquiry has been sent.": {
  "HU": "Köszönjük, elküldtük az üzenetét.",
  "DE": "Vielen Dank. Ihre Anfrage wurde gesendet.",
  "CH": "谢谢，您的咨询已发送。",
  "KR": "감사합니다. 문의가 전송되었습니다.",
  "RU": "Спасибо, ваш запрос отправлен."
 },
 "Please try again.": {
  "HU": "Kérjük, próbálja újra.",
  "DE": "Bitte versuchen Sie es erneut.",
  "CH": "请重试。",
  "KR": "다시 시도해 주세요.",
  "RU": "Попробуйте ещё раз."
 },
 "Failed to fetch": {
  "HU": "A kapcsolat megszakadt. Kérjük, próbálja újra.",
  "DE": "Verbindung unterbrochen. Bitte versuchen Sie es erneut.",
  "CH": "连接失败，请重试。",
  "KR": "연결에 실패했습니다. 다시 시도해 주세요.",
  "RU": "Не удалось подключиться. Попробуйте ещё раз."
 },
 "Email delivery is not configured yet.": {
  "HU": "Az e-mail-küldés még nincs beállítva.",
  "DE": "Der E-Mail-Versand ist noch nicht eingerichtet.",
  "CH": "邮件发送尚未设置。",
  "KR": "이메일 전송이 아직 설정되지 않았습니다.",
  "RU": "Отправка почты ещё не настроена."
 },
 "Invalid origin.": {
  "HU": "Érvénytelen kérésforrás.",
  "DE": "Ungültige Anfragequelle.",
  "CH": "请求来源无效。",
  "KR": "요청 출처가 올바르지 않습니다.",
  "RU": "Недопустимый источник запроса."
 },
 "Message is too long.": {
  "HU": "Túl hosszú az üzenet.",
  "DE": "Die Nachricht ist zu lang.",
  "CH": "消息过长。",
  "KR": "메시지가 너무 깁니다.",
  "RU": "Сообщение слишком длинное."
 },
 "Invalid message.": {
  "HU": "Érvénytelen üzenet.",
  "DE": "Ungültige Nachricht.",
  "CH": "消息无效。",
  "KR": "잘못된 메시지입니다.",
  "RU": "Некорректное сообщение."
 },
 "Please check each field and try again.": {
  "HU": "Ellenőrizze a mezőket, majd próbálja újra.",
  "DE": "Bitte überprüfen Sie die Felder und versuchen Sie es erneut.",
  "CH": "请检查各字段后重试。",
  "KR": "입력 내용을 확인한 뒤 다시 시도해 주세요.",
  "RU": "Проверьте поля и попробуйте ещё раз."
 },
 "Contact service is temporarily unavailable.": {
  "HU": "Az üzenetküldés átmenetileg nem elérhető.",
  "DE": "Der Kontaktservice ist vorübergehend nicht verfügbar.",
  "CH": "联系服务暂不可用。",
  "KR": "문의 서비스가 일시적으로 중단되었습니다.",
  "RU": "Сервис связи временно недоступен."
 },
 "Too many messages. Please try again in 15 minutes.": {
  "HU": "Túl sok üzenet érkezett. Próbálja újra 15 perc múlva.",
  "DE": "Zu viele Nachrichten. Bitte versuchen Sie es in 15 Minuten erneut.",
  "CH": "消息过多，请在 15 分钟后重试。",
  "KR": "메시지가 너무 많습니다. 15분 후 다시 시도해 주세요.",
  "RU": "Слишком много сообщений. Попробуйте через 15 минут."
 },
 "The contact inbox has not been configured yet.": {
  "HU": "A fogadó postafiók még nincs beállítva.",
  "DE": "Das Kontaktpostfach ist noch nicht eingerichtet.",
  "CH": "联系邮箱尚未设置。",
  "KR": "문의 수신함이 아직 설정되지 않았습니다.",
  "RU": "Почтовый ящик ещё не настроен."
 },
 "Email delivery failed. Your message is still in the form. Please retry.": {
  "HU": "A küldés sikertelen. Üzenete az űrlapon maradt. Próbálja újra.",
  "DE": "Der Versand ist fehlgeschlagen. Ihre Nachricht steht noch im Formular. Bitte erneut versuchen.",
  "CH": "邮件发送失败，内容仍保留在表单中，请重试。",
  "KR": "메일 전송에 실패했습니다. 내용은 양식에 남아 있으니 다시 시도해 주세요.",
  "RU": "Письмо не отправлено. Текст остался в форме. Попробуйте ещё раз."
 },
 "Delivery could not be confirmed. Please retry.": {
  "HU": "A kézbesítés nem igazolható. Kérjük, próbálja újra.",
  "DE": "Die Zustellung konnte nicht bestätigt werden. Bitte erneut versuchen.",
  "CH": "无法确认送达，请重试。",
  "KR": "전송 여부를 확인할 수 없습니다. 다시 시도해 주세요.",
  "RU": "Не удалось подтвердить доставку. Попробуйте ещё раз."
 }
});
const nodes=[],walker=document.createTreeWalker(document.querySelector('.neo-site'),NodeFilter.SHOW_TEXT);
while(walker.nextNode()){let n=walker.currentNode,k=n.textContent.trim();if(keys.includes(k)||stayLabels[k])nodes.push([n,k]);}
function tr(k){return stayLabels[k]?.[current]||translations[current]?.split('|')[keys.indexOf(k)]||k}
function choose(code){current=code;document.documentElement.lang=({CH:'zh-CN',KR:'ko'})[code]||code.toLowerCase();nodes.forEach(([n,k])=>n.textContent=tr(k));login.textContent=tr('Login');lang.textContent=flags[code]+' '+code;lang.ariaLabel=tr('Languages');refreshLanguage();try{localStorage.setItem('neo-language',code)}catch{}}
const localizedAttributes=[];
for(const el of document.querySelectorAll('.neo-site [placeholder],.neo-site [aria-label],.stay-card img')){
  for(const attr of ['placeholder','aria-label','alt']){
    const key=el.getAttribute(attr);
    if(key && stayLabels[key])localizedAttributes.push([el,attr,key]);
  }
}
function refreshLanguage(){
  for(const [el,attr,key] of localizedAttributes)el.setAttribute(attr,tr(key));
  document.dispatchEvent(new Event('neo-language-change'));
}
for(const element of document.querySelectorAll('#contact form [role=status],#contact form button')){
  let source=element.textContent.trim();
  let rendered;
  function localize(){
    const text=element.textContent.trim();
    if(text!==rendered)source=text;
    rendered=tr(source);
    if(text!==rendered)element.textContent=rendered;
  }
  new MutationObserver(localize).observe(element,{childList:true,characterData:true,subtree:true});
  document.addEventListener('neo-language-change',localize);
}
function close(){mode='';host.classList.remove('open');choices.inert=true;login.ariaExpanded=lang.ariaExpanded='false'}
function show(which){if(mode===which)return close();mode=which;items.replaceChildren();choices.inert=false;host.classList.add('open');login.ariaExpanded=String(which==='login');lang.ariaExpanded=String(which==='language');for(const key of which==='login'?['Partner','Tenant','Employee','Guest']:codes){let b=document.createElement('button');b.textContent=which==='language'?flags[key]+' '+languageNames[key]:tr(key);b.onclick=()=>{if(key==='Guest'){items.replaceChildren();for(const [name,url] of [['Airbnb','https://www.airbnb.com/trips'],['Booking.com','https://www.booking.com/myreservations.html']]){const a=document.createElement('a');a.href=url;a.textContent=name;items.append(a)}return}if(which==='login'&&key==='Employee'){location.assign('/admin/login');return}if(which==='language'){choose(key);close();lang.focus()}else{items.replaceChildren();let info=document.createElement('p');info.style.padding='12px';info.textContent=tr(key)+' — '+({HU:'A belépés a demóban nem elérhető.',DE:'Anmeldung in der Vorschau nicht verfügbar.',CH:'预览中暂不支持登录。',KR:'미리보기에서는 로그인할 수 없습니다.',RU:'Вход в демоверсии недоступен.'}[current]||'Sign-in is unavailable in this preview.');items.append(info)}};items.append(b)}}
login.onclick=()=>show('login');lang.onclick=()=>show('language');document.addEventListener('click',e=>{if(!host.contains(e.target))close()});document.addEventListener('keydown',e=>{if(e.key==='Escape'&&mode){(mode==='login'?login:lang).focus();close()}});
try{let code=localStorage.getItem('neo-language');if(codes.includes(code))choose(code)}catch{}
const hero=document.querySelector('#home img'),overlay=hero.cloneNode(false);overlay.removeAttribute('srcset');overlay.src='second-interior.jpg';overlay.style.opacity='0';overlay.classList.add('hero-swap');hero.after(overlay);
if(!matchMedia('(prefers-reduced-motion:reduce)').matches){let visible=Math.random()>.5;overlay.onload=()=>overlay.style.opacity=visible?'1':'0';setInterval(()=>{if(!document.hidden){visible=!visible;overlay.style.opacity=visible?'1':'0'}},6500)}

const mainIsland=document.querySelector('.neo-island');
const searchButton=document.createElement('button');
searchButton.className='search-toggle';
searchButton.innerHTML='<svg aria-hidden="true" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="10" cy="10" r="6.5"/><path d="m15 15 6 6"/></svg>';
mainIsland.querySelector('nav').append(searchButton);
const searchPanel=document.createElement('div');
searchPanel.className='site-search';
searchPanel.id='site-search';
searchPanel.inert=true;searchPanel.classList.remove('expanded');
searchPanel.innerHTML='<div><div class="search-content"><input type="search" autocomplete="off"><div class="matches" aria-live="polite"></div></div></div>';
mainIsland.append(searchPanel);
const field=searchPanel.querySelector('input'),matches=searchPanel.querySelector('.matches');
const searchWords={EN:['Search website','No results'],HU:['Keresés a webhelyen','Nincs találat'],DE:['Website durchsuchen','Keine Treffer'],CH:['搜索网站','没有结果'],KR:['사이트 검색','검색 결과 없음'],RU:['Поиск по сайту','Ничего не найдено']};
function labelSearch(){
  const label=(searchWords[current]||searchWords.EN)[0];
  searchButton.setAttribute('aria-label',label);
  field.placeholder=field.ariaLabel=label;
}
labelSearch();
new MutationObserver(labelSearch).observe(document.documentElement,{attributes:true,attributeFilter:['lang']});
function hideSearch(){searchPanel.inert=true;searchPanel.classList.remove('expanded');searchButton.ariaExpanded='false'}
hideSearch();
searchButton.setAttribute('aria-controls',searchPanel.id);
function normalizeSearch(s){return s.toLocaleLowerCase().normalize('NFD').replace(/\p{M}/gu,'')}
function findSections(){
  matches.replaceChildren();
  const query=normalizeSearch(field.value.trim());
  for(const section of document.querySelectorAll('.neo-site section[id]')){
    const title=section.querySelector('h1,h2')?.innerText.trim()||section.id;
    const lines=section.innerText.split(/\n+/).map(x=>x.trim()).filter(Boolean);
    const body=lines.join(' ')+' '+Array.from(section.querySelectorAll('[placeholder]'),n=>n.placeholder).join(' ');
    if(!normalizeSearch(body).includes(query))continue;
    const link=document.createElement('a');
    link.href='#'+section.id;
    link.textContent=title;
    const line=query&&lines.find(x=>x!==title&&normalizeSearch(x).includes(query));
    if(line){const snippet=document.createElement('small');snippet.textContent=line;link.append(snippet)}
    link.onclick=()=>{hideSearch();section.tabIndex=-1;section.focus({preventScroll:true})};
    matches.append(link);
  }
  if(!matches.childElementCount){const p=document.createElement('p');p.textContent=(searchWords[current]||searchWords.EN)[1];matches.append(p)}
}
searchButton.onclick=()=>{if(!searchPanel.inert)return hideSearch();close();searchPanel.inert=false;searchPanel.classList.add('expanded');searchButton.ariaExpanded='true';field.value='';findSections();field.focus()};
field.oninput=findSections;
document.addEventListener('click',e=>{if(!searchPanel.contains(e.target)&&!searchButton.contains(e.target))hideSearch()});
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&!searchPanel.inert){hideSearch();searchButton.focus()}});
if(matchMedia('(hover:hover) and (prefers-reduced-motion:no-preference)').matches){
  for(const island of [mainIsland,host,document.querySelector(".island-action")]){
    island.addEventListener('pointermove',e=>{const box=island.getBoundingClientRect();island.style.setProperty('--glint',100*(e.clientX-box.left)/box.width+'%')});
    island.addEventListener('pointerleave',()=>island.style.removeProperty('--glint'));
  }
}

const appearance=document.createElement('button');
appearance.className='appearance-toggle';
appearance.type='button';
appearance.innerHTML='<svg aria-hidden="true" viewBox="0 0 24 24" width="22" height="22"><circle cx="12" cy="12" r="9.5" fill="none" stroke="currentColor" stroke-width="2"/><path fill="currentColor" fill-rule="evenodd" d="M12 2a10 10 0 0 0 0 20V2Zm0 6a4 4 0 1 1 0 8 4 4 0 1 1 0-8Z"/></svg>';
login.before(appearance);
function updateAppearance(){
  const label=({HU:'Sötét mód',DE:'Dunkelmodus',CH:'深色模式',KR:'다크 모드',RU:'Тёмный режим'})[current]||'Dark mode';
  appearance.ariaLabel=appearance.title=label;
  appearance.setAttribute('aria-pressed',String(document.documentElement.dataset.theme!=='light'));
}
appearance.onclick=()=>{
  const theme=document.documentElement.dataset.theme==='light'?'dark':'light';
  document.documentElement.dataset.theme=theme;
  try{localStorage.setItem('neo-appearance',theme)}catch{}
  updateAppearance();
};
updateAppearance();
new MutationObserver(updateAppearance).observe(document.documentElement,{attributes:true,attributeFilter:['lang']});

lang.textContent=flags[current]+' '+current;
const navigation=mainIsland.querySelector('nav');
const topRow=document.createElement('div');
topRow.className='island-top';
mainIsland.prepend(topRow);
topRow.append(mainIsland.querySelector('.neo-brand'),navigation);
const menuButton=document.createElement('button');
menuButton.className='mobile-menu';
menuButton.setAttribute('aria-controls','mobile-navigation');
topRow.append(menuButton);
const menuPanel=document.createElement('div');
menuPanel.className='mobile-links';
menuPanel.id='mobile-navigation';
const clip=document.createElement('div');
menuPanel.append(clip);
mainIsland.insertBefore(menuPanel,searchPanel);
const narrow=matchMedia('(max-width:700px)');
function setMenu(open){
  menuPanel.classList.toggle('expanded',open);
  menuPanel.inert=!open;
  menuButton.ariaExpanded=String(open);
  if(!open)hideSearch();
}
function layoutMenu(){
  setMenu(false);
  (narrow.matches?clip:topRow).append(navigation);
}
function menuLabel(){menuButton.textContent=({HU:'Menü',DE:'Menü',CH:'菜单',KR:'메뉴',RU:'Меню'})[current]||'Menu'}
menuLabel();layoutMenu();
new MutationObserver(menuLabel).observe(document.documentElement,{attributes:true,attributeFilter:['lang']});
narrow.addEventListener('change',layoutMenu);
menuButton.onclick=()=>setMenu(menuPanel.inert);
document.addEventListener('click',e=>{if(!mainIsland.contains(e.target)||e.target.closest('.neo-island a'))setMenu(false)});
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&!menuPanel.inert){setMenu(false);menuButton.focus()}});



const stayForm=document.querySelector('#stay-search-form');
const stayList=document.querySelector('#stay-results');
if(stayForm && stayList){
  const {arrival,departure,place,guests}=stayForm.elements;
  const dateKey=d=>[d.getFullYear(),String(d.getMonth()+1).padStart(2,'0'),String(d.getDate()).padStart(2,'0')].join('-');
  arrival.min=dateKey(new Date());
  const setDates=()=>{
    const next=new Date((arrival.value||arrival.min)+'T12:00:00');
    next.setDate(next.getDate()+1);
    departure.min=dateKey(next);
    departure.required=Boolean(arrival.value);
    arrival.required=Boolean(departure.value);
  };
  setDates();stayForm.oninput=setDates;
  const cards=[...stayList.querySelectorAll('.stay-card')];
  for(const card of cards){
    const title=card.querySelector('h3');
    card.dataset.listingName=nodes.find(([node])=>node.parentElement===title)?.[1]||title.textContent;
  }
  const reset=stayList.querySelector('.stay-reset'),status=stayList.querySelector('.stay-count');
  let matchCount=null;
  function showCount(){status.textContent=matchCount===null?'':matchCount?tr('Matches:')+' '+matchCount:tr('No matching apartments. Try another area or guest count.')}
  document.addEventListener('neo-language-change',showCount);
  function update(filtered){
    let count=0;
    for(const card of cards){
      const matches=normalizeSearch((card.innerText || card.textContent)+' '+card.dataset.listingName).includes(normalizeSearch(place.value.trim()));
      card.hidden=filtered && (!matches || Number(card.dataset.capacity)<Number(guests.value));
      if(!card.hidden)count++;
      const link=card.querySelector('a'),url=new URL(link.href);
      const air=url.hostname.includes('airbnb');
      const params=air?['check_in','check_out','adults']:['checkin','checkout','group_adults'];
      [arrival.value,departure.value,filtered?guests.value:''].forEach((v,i)=>{
        if(v)url.searchParams.set(params[i],v);else url.searchParams.delete(params[i]);
      });
      link.href=url.href;
    }
    reset.hidden=!filtered;matchCount=filtered?count:null;showCount();
  }
  stayForm.onsubmit=e=>{e.preventDefault();update(true);stayList.scrollIntoView({block:'start'});};
  reset.onclick=()=>{stayForm.reset();setDates();update(false);place.focus()};
}
})();
