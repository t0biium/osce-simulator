/* Rule-based patient. No network, no AI: every question is matched to topics, and each case holds the answers. */
(function(root){
"use strict";
// id, pattern, noun for a default "no" answer (or null), default answer when there is no noun
const I=[
["intro",/\b(my name is|i am (a |the |one of the )?(\w+ ){0,3}(medical student|student|doctor|dr)\b|i am dr|this is dr|i am \w+,? (a|the|one of|your))/,null,"Hello, nice to meet you."],
["hello",/^(hi|hello|good (morning|afternoon|evening|day)|hey)\b/,null,"Hello."],
["name",/\b(your (full )?name|what (is|should) .{0,12}(name|call you)|who are you|you are (mr|mrs|ms|miss)|confirm your (name|identity|details)|(are|is) (you|it|this) (mr|mrs|ms|miss))\b/,null,null],
["age",/\b(how old|your age|date of birth|(when|what day) were you born|your birthday|birth date)\b/,null,null],
["consent",/\b((is|would) (that|it|this) (be )?(ok|okay|alright|all right|fine)|(are|would) you (be )?(happy|ok|okay|comfortable)|do you (agree|consent|mind)|(may|can|could) i (just )?(ask|have a chat|talk|speak|take a (short |brief )?history)|your (permission|consent)|is that (ok|okay|alright|all right|fine)|if (that is|you are) (ok|okay|alright|all right|fine))\b/,null,"Yes, that is fine."],
["private",/\b(confidential|between us|stays? (private|here)|privacy|private)\b/,null,"Good to know, thank you."],
["open",/\b(what (brings|(is |has )?brought)|how can i help|how (may|can) (i|we) help|what (can|could) (i|we) do for you|what (seems to be|is) the (problem|matter|trouble)|what is (wrong|going on|bothering you|troubling you)|what (has )?happened|tell me (what|why|about (it|the problem|your (problem|symptoms|complaint)))|why (are you|have you come|did you come)|what is the reason|(describe|explain) (your|the|me) (problem|symptoms|what)|in your own words|how are you feeling|what made you come)\b/,null,null],
["more",/^(ok(ay)? )?(please )?(go on|carry on|continue|tell me (a bit |a little )?more|can you tell me (a bit |a little )?more|anything more|and then|what else)( about (it|that|this))?$/,null,null],
["onset",/\b(last (seen )?(well|normal|healthy)|when did|since when|how long|when was the (first|start)|when have you|(when|how) did (it|this|that|the|they|these|your) .{0,30}(start|begin)|start(ed)? (suddenly|gradually)|(sudden(ly)?|gradual(ly)?)|first (notice|time)|for how (long|many)|how many (years|months|weeks|days)|what were you doing|come on|came on|onset)\b/,null,null],
["duration",/\b(how long (does|do|did) (it|they|this|each|one|an|the)|(last|lasts|lasted) (for )?how long|how long .{0,25}last)\b/,null,null],
["site",/\b(where (exactly |precisely )?(is|does|do|did|are|was|in|on|the)|which (side|part|leg|arm|eye|area|place)|point to|show me where|location|one side|both (sides|eyes|legs|arms|hands))\b/,null,null],
["radiate",/\b(radiat\w+|spread|move (anywhere|to)|go (anywhere|to|down|into) .{0,12}(else|arm|back|jaw|shoulder|leg)|go anywhere|travel anywhere|shoot(ing)?)\b/,"spreading anywhere",null],
["character",/\b(what (kind|type|sort) of|what (is|does|was|did) (it|the \w+|this|that) (feel )?like|describe (it|the|your|this|that)|(sharp|dull|burning|throbbing|pulsating|pressing|crushing|stabbing|aching|tight|cramping|crampy)|character|feels? like|regular or irregular|how does it feel)\b/,null,null],
["severity",/\b(how (bad|severe|strong|intense|painful|much does it hurt)|scale (of|from)|(one|1|zero|0) to (ten|10)|out of (ten|10)|severity|worst (pain|headache))\b/,null,null],
["timing",/\b(all the time|constant(ly)?|come(s)? and go(es)?|on and off|intermittent|how (often|frequent\w*|many times)|certain times?|(at|during) (the )?(night|day)|time of (the )?day|in the morning|morning or|every day|getting (worse|better)|got(ten)? (worse|better)|(chang|progress)\w* (over|since|with)|improv\w+ (since|over)|pattern)\b/,null,null],
["worse",/\b((make|makes|made|making) (it|this|that|them|the \w+|your \w+) (any )?(worse|better or worse)|worse (when|with|if|on|after|at)|aggravat\w+|trigger\w*|bring(s)? it on|provok\w+|better or worse)\b/,null,"Nothing that I have noticed."],
["better",/(?!(help|helps|helped) you\b)\b((make|makes|made|help|helps|helped|reliev\w+) (it|this|that|them|the \w+|your \w+)? ?(any )?(better|go away|at all)?|better (when|with|if|on|after)|anything help|what helps|reliev\w+|ease(s|d)?|tried anything|(taken|take|tried) anything (for|to))\b/,null,"Not really."],
["before",/\b(happened before|had (this|it|that|anything like this|something (like this|similar)|similar \w+) before|ever had (this|that|it|anything like|something like|similar)|previous(ly)? (episode|attack|had)|first time|similar (episode|problem|symptom)s?|before this|(like (this|that|these|it)|similar|same|such)( \w+){0,3} (before|in the past|previously)(?! (your|the|each|a|an|you|meals?|eating|food|bed|sleep\w*|periods?|menstruation|sex)\b))\b/,null,"No, this is the first time."],
["fever",/\b(fever(s|ish)?|(high )?temperature|chills|shiver\w*|rigors?|feel(ing)? hot)\b/,"fever"],
["sweats",/\b(night ?sweats?|sweat(s|ing|y)?( at night)?)\b/,"sweating at night"],
["weight",/\b(grow(ing|s|th)?|thriv\w+|(lost|lose|losing|gain\w*|put on|change\w* (in|of)|unintentional\w*) (any |some )?(weight|kilos|pounds)|weight( loss| gain| change\w*)?|clothes .{0,10}(loose|tight))\b/,"change in my weight"],
["appetite",/\b(appetite|eating (well|normally|less|ok|okay)|off your food|how (are|is) (you|your) eating)\b/,null,"I eat normally."],
["fatigue",/\b(tired(ness)?|fatigue\w*|exhaust\w+|energy|worn out)\b/,"unusual tiredness"],
["nausea",/\b(nause\w+|sick(ness)?( to your stomach)?|vomit\w*|throw(n|ing)? up|threw up|been sick)\b/,"nausea or vomiting"],
["swallow",/\b(swallow\w*|chok\w+|food (get|gets|getting) stuck)\b/,"trouble swallowing"],
["bellypain",/\b((stomach|belly|abdominal|abdomen|tummy|epigastric|pelvic|lower abdominal|period-like) ?(pain|ache|cramp\w*|discomfort)?s?|pain in (your|the) (stomach|belly|abdomen|tummy|pelvis))\b/,"tummy pain"],
["shoulder",/\b(shoulder( tip)?s?( pain)?)\b/,"shoulder pain"],
["bowel",/\b(bowel\w*|stools?|diarrh\w+|constipat\w+|poo(p|ing)?|toilet habits?|(go|going) to the toilet|motions?)\b/,null,"My bowels are normal."],
["bloodstool",/\b((blood|bleeding|mucus|slime) .{0,20}(stool|bowel|poo|motion|back passage|toilet|rectal)\w*|(black|tarry|bloody) stools?|rectal bleeding)\b/,"blood in my stool"],
["urine",/\b(urin\w+|pee(ing)?|pass(ing)? water|waterworks|bladder|burning when)\b/,"problem passing urine"],
["incontinence",/\b(incontinen\w+|wet (yourself|himself|herself)|leak\w* (of )?urine|(lose|lost|losing) control of (your|his|her) (bladder|bowels?|urine))\b/,"loss of bladder control"],
["thirst",/\b(thirst\w*|drink(ing)? (a lot|more)( of)?( water)?)\b/,"unusual thirst"],
["cough",/\b(cough\w*)\b/,"cough"],
["sputum",/\b(sputum|phlegm|mucus|bring(ing)? (anything|something) up|dry or|productive|chesty)\b/,"phlegm"],
["haemo",/\b((cough\w*|bring\w*|spit\w*) (up |out )?(any |some )?blood|blood .{0,18}(cough|sputum|phlegm|handkerchief|tissue|spit)|ha?emoptysis)\b/,"blood when I cough"],
["breath",/\b(breathless\w*|short(ness)? of breath|(difficult\w*|trouble|problems?|hard|struggl\w*) .{0,8}(to )?breath(e|ing)|out of breath|dyspn\w+|catch your breath)\b/,"shortness of breath"],
["wheeze",/\b(wheez\w*|whistling)\b/,"wheezing"],
["hoarse",/\b(hoarse\w*|(change\w* (in|to) )?(your|his|her) voice|voice chang\w*)\b/,"change in my voice"],
["orthopnoea",/\b(lying (flat|down)|lie (flat|down)|how many pillows|pillows|wak(e|ing) (up )?(at night )?(breathless|gasping|short))\b/,"trouble lying flat"],
["chestpain",/\b((chest|heart) (pain|tight\w*|pressure|discomfort)s?|pain in (your|the) chest|chest hurt)\b/,"chest pain"],
["palpit",/\b(palpitation\w*|heart ?(beat\w*)? ?(is )?(racing|fast|pounding|flutter\w*|irregular\w*|skip\w*)|(racing|pounding|irregular|fast) heart\w*|heart rac\w+)\b/,"palpitations"],
["legswell",/\b((leg|calf|ankle|legs|calves|ankles|feet|foot|hands?|face|facial)s? .{0,12}(swell\w*|swollen|pain\w*|puff\w*|red)|(swell\w*|swollen|pain) (in|of|on) (your|the|one|either|his|her) (leg|legs|calf|calves|ankles?|feet|face|hands?)|swelling|swollen)\b/,"swelling"],
["dizzy",/\b(dizz\w+|light ?headed\w*|vertigo|spinning|room spin\w*)\b/,"dizziness"],
["faint",/\b(faint\w*|pass(ed)? out|black(ed)? ?out|los(e|t|s|ing) (of )?conscious\w*|collaps\w+|unconscious)\b/,"fainting"],
["headache",/\b(headaches?|head (hurt|pain)\w*|migraines?|pain in (your|the) head)\b/,"headache"],
["thunder",/\b(worst headache|thunderclap|reach\w* (its )?(peak|maximum|worst)|how (quickly|fast) did|within (seconds|minutes)|like a (blow|hit))\b/,null,null],
["photophobia",/\b((bright )?lights? (bother|hurt|sensitiv|disturb|make|worse)\w*|sensitiv\w+ to (light|sound|noise)|photophobia|(light|noise|sound)s? (or|and) (light|noise|sound)s?|bothered by (light|noise|sound))\b/,"problem with bright light"],
["neck",/\b((stiff\w*|pain\w*|sore) .{0,10}neck|neck .{0,10}(stiff\w*|pain\w*|sore|hurt))\b/,"neck stiffness"],
["vision",/\b(vision|visual\w*|eyesight|blurr\w+|see(ing)? (properly|clearly|normally|double|flashing|spots|lights)|sight|eyes?|flash\w* lights?|zig ?zag\w*|blind\w*)\b/,"problem with my eyesight"],
["diplopia",/\b(double vision|see\w* double|diplopia|two (images|of everything))\b/,"double vision"],
["eyepain",/\b(colou?rs?|pain\w* .{0,18}(eyes?|mov\w+ .{0,6}eyes?)|eyes? .{0,12}(pain\w*|hurt\w*|sore)|hurt\w* .{0,24}eyes?|colou?rs? .{0,14}(look|appear|faded|washed|vision|different))\b/,"pain in my eyes"],
["eyelid",/\b(eye ?lids?|droop\w*|ptosis)\b/,"drooping eyelids"],
["weak",/\b(weak\w*|(lost|loss of) (strength|power)|strength|(mov\w+|lift\w*|us\w+) .{0,14}(arms?|legs?|hands?)|paraly\w+|clumsy|drop(ping|ped)? things|climb\w* stairs|stairs)\b/,"weakness"],
["face",/\b(fac(e|ial) .{0,12}(droop\w*|weak\w*|asymm\w*|hang\w*|different|crooked)|smile|mouth .{0,12}(droop\w*|hang\w*|crooked))\b/,"change in my face"],
["numb",/\b(numb(ness|ed)?|tingl\w+|pins and needles|(loss of |lost |any )?(feeling|sensation) in|sensation|sensory)\b/,"numbness or tingling"],
["speech",/\b(speech|speak\w*|slur\w*|(find|finding|get) .{0,8}words?|talk\w* (normally|clearly|properly)|understand (speech|words|you|him|her))\b/,"trouble speaking"],
["balance",/\b(balance|unstead\w+|coordinat\w+|walk\w*|gait|falls?|fallen|fell|shuffl\w+)\b/,null,"I walk normally."],
["seizure",/\b(seizures?|fits?|convuls\w+|jerk\w*|shak(e|ing) (all over|of|in|during)|twitch\w*|epilep\w+|stiff(en\w*)?)\b/,"seizures"],
["tongue",/\b((bit|bite|bitten|biting) .{0,8}tongue|tongue)\b/,"bitten tongue"],
["postictal",/\b(confus\w+|(remember|recall|memory of)|(after(wards)?|recover\w*) .{0,14}(feel|sleepy|drowsy|confus\w*|normal|how long)|recover\w*|drowsy|disorientat\w+|disoriented|sleepy after)\b/,"confusion"],
["tremor",/\b(tremors?|shak(e|y|ing)|trembl\w+)\b/,"tremor"],
["slow",/\b(slow\w*|buttons?|handwriting|writing|smaller writing|turn\w* (over )?in bed|get\w* (up )?out of (a |the )?(chair|bed)|rigid\w*)\b/,"slowness"],
["smell",/\b(smell|taste)\b/,"change in my sense of smell"],
["rbd",/\b(act\w* out .{0,8}dreams?|dreams?|kick\w* .{0,14}sleep|shout\w* .{0,14}sleep|(talk|mov)\w* .{0,8}in (your|his|her) sleep|nightmares?)\b/,"unusual dreams"],
["halluc",/\b(hallucinat\w*|(see|sees|seeing|saw|hear|hears|hearing) (things|people|voices|animals|insects|something|someone)( .{0,24}(not|nobody|no one) ?\w*)?)\b/,"seeing or hearing things that are not there"],
["hearing",/\b(hearing( loss| problems?)?|deaf\w*|tinnitus|(ringing|buzzing|noise) in (your|the|her|his) ears?|(can|do|does) (you|he|she) hear (well|normally|everything))\b/,"hearing problem"],
["memory",/\b(memory|forget\w*|concentrat\w+)\b/,"memory problems"],
["fluctuate",/\b(end of the day|in the evenings?|after (exercise|activity|use|using|reading|rest\w*)|worse (later|as the day)|better (after|with) rest|get\w* tired(er)? .{0,14}(chew|talk|use)\w*|chew\w*|fatigab\w+|rest)\b/,null,"I have not noticed a pattern like that."],
["aura",/\b(warning (signs?|before)|before (the|each|your) (headache|pain|attack|seizure|fit|collapse)|aura|just before|see anything before)\b/,"warning before it"],
["jaw",/\b(jaw|chewing)\b/,"jaw pain"],
["scalp",/\b(scalp|comb\w*|brush\w* (your )?hair|temples?)\b/,"tenderness of my scalp"],
["girdle",/\b((stiff\w*|pain\w*|ach\w*) .{0,24}(shoulders|hips|muscles)|(shoulders|hips) .{0,14}(stiff\w*|pain\w*|ach\w*)|muscle (pain|ache)s?)\b/,"stiff shoulders or hips"],
["stiff",/\b(morning stiffness|stiff\w* .{0,16}morning|stiff\w*|how long .{0,16}loosen)\b/,"stiffness"],
["joints",/\b(joints?|knees?|fingers|hands swollen)\b/,"joint pain"],
["backpain",/\b(back ?(pain|ache)|(lower |bad )?(?<!\b(?:come|comes|coming|go|goes|going|get|gets|call|be|bring|report) )back|spine|buttocks?)\b/,"back pain"],
["cauda",/\b(saddle|numb\w* .{0,20}(bottom|genital|between your legs|groin)|(control|problem\w*|difficult\w*|trouble) .{0,16}(bladder|bowels?))\b/,"problem with my bladder or bowels, or numbness there"],
["exercise",/\b(better (with|after|when) (mov\w+|exercise|activity)|(exercise|movement|moving|activity|sport) .{0,14}(help|better|improve|worse)|(help|better|improve|worse) .{0,14}(exercise|movement|moving|activity|sport)|(pain|it|that|this|symptoms?|attacks?|come|comes|happen|happens) .{0,24}(when|during|with|after|on|while) .{0,14}(exercis\w*|exertion|effort|physical(ly)?( activ\w*)?|sports?))\b/,null,"I have not noticed."],
["skin",/\b(rash\w*|skin( problem\w*| change\w*)?|psoriasis|eczema|spots|itch\w*|acne)\b/,"skin problem"],
["cold",/\b(hot (bath|shower|weather|day)s?|heat|(feel\w* )?(the )?cold|heat|warm(er)?|intoleran\w+)\b/,"trouble with cold or heat"],
["hair",/\b(hair( loss| growth)?|hairy|facial hair)\b/,"change in my hair"],
["neckswell",/\b((swell\w*|swollen|bigger|changes?) .{0,12}neck|neck .{0,12}(swell\w*|swollen|bigger)|goitre|goiter|thyroid|lumps?( in your neck)?|glands?)\b/,"lumps"],
["mouth",/\b(sore (mouth|tongue)|mouth or tongue|dry mouth|mouth .{0,8}(sore|dry|pain\w*)|mouth (ulcer|sore)s?|ulcers?|sore throat|throat|runny nose|nose|sinus\w*|postnasal)\b/,"problem with my nose or throat"],
["reflux",/\b(heartburn|reflux|acid|indigestion)\b/,"heartburn"],
["mood",/\b(mood|depress\w*|low|(feel\w*|been) (down|sad|anxious)|anxi\w+|stress\w*|enjoy\w*|suicid\w*|harm\w* yourself|cop(e|ing))\b/,null,"My mood is all right."],
["sleep",/\b(wakes? (you|him|her)|woken|(wake|wakes) .{0,12}night|sleep\w*|slept|insomnia)\b/,null,"I sleep all right."],
["injury",/\b(injur\w*|trauma|accident|hit (your|his|her) head|head (injury|trauma)|bump\w*)\b/,"injury"],
["bleedrisk",/\b(bruis\w+|bleed\w* (easily|problem|disorder|tendency)|bleeding (problem|disorder|tendency)s?|recent(ly)? (had )?(surgery|operation|stroke|bleed\w*))\b/,"bleeding problems or recent operations"],
["immobile",/\b((long|recent) (flight|journey|trip|travel|car|bus)s?|flights?|flown|fly|immobil\w+|bed ?rest|bedridden)\b/,"long journeys"],
["clots",/\b(blood clots?|thrombos[ie]s|dvt|embolism|clotting)\b/,"blood clots"],
["pmh",/\b((any|other|past|previous) (medical |health |chronic |long[- ]term )?(conditions?|illness\w*|problems?|diseases?|history)|medical (history|conditions?|problems?)|(suffer|treated) (from|for)|diagnosed with|generally (healthy|well)|otherwise (healthy|well)|(diabetes|blood pressure|hypertension|heart (disease|problem|attack|failure)s?|strokes?|cancer|asthma|copd|kidney\w*|cholesterol|autoimmune|tuberculosis|tb))\b/,null,"No, I am healthy otherwise."],
["surgery",/\b(surger\w+|operations?|operated|hospital(i[sz]ed)?( before| stay| admission)?)\b/,null,"No operations."],
["meds",/\b(creams?|ointments?|medic(ation|ine|ines|ations)|tablets?|pills?( at the moment)?|drugs? (do you|are you|regularly)|prescri\w+|over the counter|painkillers?|ibuprofen|paracetamol|aspirin|supplements?|take anything regularly|(taking|take|on) any(thing)? (regular|at the moment)|herbal)\b/,null,"I do not take any medicines."],
["anticoag",/\b(blood thinn\w+|anticoag\w+|warfarin|apixaban|rivaroxaban|marcumar)\b/,"blood thinners"],
["allergy",/\b(allerg\w+)\b/,null,"No allergies."],
["family",/\b((run|runs) in (the|your) family|family (history|members?)|(your|his|her) (family|mother|father|parents?|sisters?|brothers?|siblings?|relatives?)|(anyone|anybody|someone) (else )?in (the|your) family|hereditary)\b/,null,"Nothing special in the family."],
["smoke",/\b(smok\w+|cigarettes?|tobacco|vap(e|ing)|pack\w*)\b/,null,"No, I do not smoke."],
["alcohol",/\b(alcohol\w*|(drink|units|glasses) .{0,14}(wine|beer|week|alcohol)|beer|wine|do you drink)\b/,null,"A glass of wine now and then."],
["drugs",/\b((recreational|illegal|illicit|street|party) (drugs?|substances?)|cannabis|cocaine|weed|(use|take|taking|using) (any )?drugs)\b/,null,"No drugs, no."],
["job",/\b(job|work\w*|occupation|profession|(do )?for a living|employ\w+|retired|stud(y|ying)|school)\b/,null,"I work in an office."],
["home",/\b(live (with|alone|on)|living (with|alone|situation)|at home|who (is|do you live)|married|partner|children|kids|house|support)\b/,null,"I live with my partner."],
["travel",/\b(travel\w*|abroad|holidays?|countries|country)\b/,"recent travel"],
["contact",/\b(contact with|(anyone|anybody|someone) (else )?(ill|sick|with)|around (you )?.{0,12}(ill|sick)|infect\w+|(eaten|ate|eat) .{0,16}(unusual|restaurant|raw|bad|different)|pets?|animals?)\b/,"contact with sick people"],
["exposure",/\b(asbestos|dust|chemicals?|fumes)\b/,"dust or chemicals at work"],
["diet",/\b(diet|what do you (usually )?eat|vegetarian|vegan|meat|food)\b/,null,"I eat a normal mixed diet."],
["driving",/\b(driv\w+|car|licen[cs]e)\b/,null,"Yes, I drive a car."],
["impact",/\b((affect\w*|impact\w*|interfer\w*|influenc\w*|chang\w*) .{0,14}(your|daily|every ?day|normal)? ?(life|work|day|activit\w+|sleep|job)|daily (life|activities|living)|everyday life|manag\w+ (at home|with)|stop\w* you from)\b/,null,null],
["lmp",/\b(last (menstrual )?period|lmp|period (late|due)|missed (a |your )?period|when was your (last )?period)\b/,null,"About two weeks ago."],
["cycle",/\b((periods?|cycles?|menstrua\w+) ?.{0,16}(regular\w*|normal|often|long|like)?|how (often|heavy|many days) .{0,14}(periods?|bleed\w*)|menarche|first period)\b/,null,"My periods are regular, about every 28 days."],
["heavy",/\b(heavy|clots|how many (pads|tampons)|pads?|tampons?|how much (blood|bleeding)|amount of (blood|bleeding)|soak\w*)\b/,null,"Not heavy."],
["vagbleed",/\b((vaginal|any|the|had|some) (bleeding|blood|spotting)|bleed(ing)? (from|down|between|vaginal\w*)|spotting|colou?r .{0,12}(blood|bleeding)|bright red)\b/,"bleeding"],
["pcb",/\b((bleed\w*|blood|pain\w*|hurt\w*|spotting) .{0,16}(after|during|with) (sex|intercourse|sexual)|(sex|intercourse) .{0,14}(pain\w*|hurt\w*|bleed\w*)|post ?coital|dyspareunia|(painful|pain during) (sex|intercourse))\b/,"bleeding or pain with sex"],
["dysmen",/\b(pain\w* periods?|periods? .{0,10}(pain\w*|hurt\w*)|pain\w* .{0,14}(during|with|before) (your |the )?(periods?|menstruation)|period pains?|dysmenorrh\w+)\b/,"painful periods"],
["discharge",/\b(discharge)\b/,"unusual discharge"],
["sexhx",/\b(sexually active|sexual (partner|history|contact)s?|(new|regular|how many|many) partners?|unprotected|have sex|intercourse|condoms?)\b/,null,"Yes, I have one regular partner."],
["sti",/\b(sexually transmitted|stis?|stds?|chlamydia|gonorrh\w+|(pelvic|previous) infections?|pelvic inflammatory)\b/,"sexual infections"],
["contraception",/\b(contracept\w+|birth control|the pill|coil|iud|protection|prevent pregnancy)\b/,null,"We use condoms."],
["preg",/\b((could|might|are) you (be )?(currently )?pregnant|pregnancy test|chance .{0,14}pregnan\w+)\b/,null,"No, I do not think so."],
["obshx",/\b(been pregnant( before)?|(previous|other|earlier|how many|first|past|any) (pregnanc\w+|births?|deliver\w+|children|miscarriages?|babies|baby)|miscarr\w+|c(a)?esarean\w*|given birth|(section|sections)|terminations?|abortions?)\b/,null,"I have never been pregnant."],
["gest",/\b(how (many weeks|far along|far (gone|on))|weeks (pregnant|are you)|due date|which week)\b/,null,null],
["fm",/\b((baby|baby's|fetal|foetal|babies) .{0,14}(mov\w+|kick\w*)|(feel|felt|feeling) .{0,14}(baby|kick\w*|mov\w+))\b/,null,null],
["contractions",/\b(contractions?|tighten\w*|labou?r)\b/,"contractions"],
["waters",/\b(waters?( broken| broke| break\w*)|(your|the) waters?|fluid (loss|leak\w*)|leak\w* fluid|gush)\b/,"fluid leaking"],
["antenatal",/\b(antenatal|ante ?natal|prenatal|(check|appointment|scan|ultrasound)\w* .{0,20}(pregnan\w+|normal|so far|baby)|pregnancy (so far|been|going)|scans?|placenta|low[- ]lying|(complications?|problems?) .{0,12}pregnan\w+)\b/,null,"All my check-ups were normal."],
["rhesus",/\b(blood (group|type)|rhesus)\b/,null,"I do not know my blood group."],
["ruq",/\b(under (your|the) ribs|(upper|right) (abdom\w+|stomach|belly|tummy)|upper (abdominal|stomach|belly|tummy) pain)\b/,"pain under my ribs"],
["meno",/\b(menopaus\w+|hot flushe?s?|hot flashes)\b/,null,"No, my periods have not stopped."],
["hrt",/\b(hrt|hormon\w+( replacement| therapy| treatment| tablets)?|tamoxifen|o?estrogen)\b/,"hormone treatment"],
["smear",/\b(smears?|pap( test| smear)?|cervical (screening|cancer screening)|hpv|vaccin\w+|immuni[sz]\w+)\b/,null,"My check-ups and vaccinations are up to date."],
["wish",/\b((plan\w*|want\w*|wish\w*|try\w*|hoping|think\w* (of|about)) .{0,16}(children|pregnan\w+|babies|baby|a family|conceive|conceiving)|fertility|more children|another (child|baby))\b/,null,"Maybe one day, not now."],
["galact",/\b(milk|nipple\w*|breasts?)\b/,"breast changes"],
["ideas",/\b(what do you think (is|it|might|could|may|causes|caused|the)|(do|have) you (have )?(any )?(ideas?|thoughts?|thought about) .{0,30}|your (own )?(ideas?|thoughts?)|any idea|you think .{0,20}(caus\w+|going on|happening|might be))\b/,null,"I really have no idea, doctor."],
["concerns",/\b((are|is|were) (you|there) .{0,24}(worr\w+|concern\w*|afraid|scared|anxious about)|what (is|are|do|does)? ?.{0,20}(worr\w+|concern\w*|scares?|afraid|fear)|(any|your|main|biggest) (particular |specific )?(concerns?|worr(y|ies)|fears?)|worries? you)\b/,null,"I just want to know that it is nothing serious."],
["expect",/\b((what|anything) .{0,24}(hop(e|ing)|expect\w*|want (me|us|from)|like (me|us) to do|would you like (from|to happen|us|me))|your expectations?|hoping (for|to get|we)|expect\w* from)\b/,null,"I would like to know what it is and what we can do."],
["empathy",/\b(sorry (to hear|that|you|for|about)|(must|that) (be|have been|sounds?|is) (very |really |quite |so |been )?(difficult|hard|frightening|scary|worrying|stressful|tough|unpleasant|painful|upsetting|awful|distressing)|i (can )?(understand|see|imagine|appreciate) (that|how|why|this|you|your)|(sounds?|seems?) (very |really |quite )?(difficult|hard|frightening|scary|worrying|stressful|tough|unpleasant|painful)|understandable|(do not|no need to) worry|take your time|you did the right thing|good (that|thing) you came|we will (look after|take care of|help) you)\b/,null,"Thank you, doctor."],
["summary",/\b(to (summari[sz]e|sum up|recap)|summari[sz]e|let me (just )?(repeat|recap|check|make sure|go over)|(have i|did i) (understood|understand|got|get|miss\w*) .{0,20}(correct\w*|right|anything)?|so,? (you have (had|been)|you told me|just to)|if i (understood|understand) (you )?(correctly|right)|is that (correct|right))\b/,null,"Yes, that is right."],
["else",/\b(anything else|something else|any other (symptoms?|questions?|problems?|complaints?|things?)|other symptoms|(do you have|any) (any )?questions?|anything (you would like|you want) to (ask|add|tell)|have i missed)\b/,null,"No, I think that is everything."],
["safety",/\b((if|when) .{0,60}(worse|return\w*|come back|call|emergency|ambulance|112|999|hospital|straight away|immediately|right away)|come back (if|in|to|when)|(call|ring|phone) (an ambulance|the ambulance|112|999|911|us|me)|(see|review) you (again )?(in|next|after)|follow[- ]?up|next appointment)\b/,null,"All right, I will do that."],
["thanks",/\b(thank you|thanks|good ?bye|bye|take care)\b/,null,"Thank you, doctor."],
["check",/\b((does|did) (that|this) make sense|(could|can) you (tell|repeat|explain) .{0,24}(back|own words|we (discussed|agreed))|(is|was) (that|everything) clear|(do|did) you understand|just to check .{0,20}understand\w*)\b/,null,"Yes, I think I understand."],
["explain",/\b(i (think|believe|suspect) (that )?(you|it|this|the|your)|(it|this) (could|might|may|is likely|is probably|looks like|sounds like)|(most likely|probable|likely) (diagnosis|cause)|the (diagnosis|results?|test) (is|are|shows?|means?)|(?<!\b(do|did|if|when|have|that|since|anything|what|long) )you (have|may have|might have|probably have) (a |an )\w+|(i|we) (would like|want|need|will|should|are going|am going|recommend|suggest) (to )?(\w+ )?(do|arrange|order|refer|admit|send|start|give|treat|prescribe|perform|run|organi[sz]e|call|bring|take you|make sure))\b/,null,null]
];
const P={},N={},DEF={};for(const[a,b,c,d]of I){P[a]=b;N[a]=c||null;DEF[a]=d===undefined?null:d}
const ORDER=I.map(x=>x[0]);
const GENERIC=["onset","duration","site","radiate","character","severity","timing","worse","better","before"];
const TALK=["intro","hello","name","age","consent","private","open","more","ideas","concerns","expect","empathy","summary","else","safety","thanks","check","explain","impact"];
// a specific topic silences broader ones it always contains
const HIDE={halluc:["vision","hearing"],mouth:["tongue"],sleep:["timing"],haemo:["cough","sputum","vagbleed"],bloodstool:["bowel","vagbleed"],diplopia:["vision"],eyepain:["vision"],eyelid:["vision"],thunder:["headache","severity","onset"],aura:["headache","seizure"],pcb:["vagbleed","sexhx"],dysmen:["cycle","bellypain"],lmp:["cycle","onset"],incontinence:["urine","bowel"],exposure:["contact"],cauda:["urine","bowel","numb","incontinence"],rbd:["sleep","speech"],ideas:["explain","site"],anticoag:["meds"],immobile:["travel"],ruq:["bellypain"],face:["weak","eyelid"],cycle:["character"],fm:["obshx"],gest:["onset","preg"],obshx:["home","preg"],girdle:["stiff","joints","shoulder","seizure","timing"],neckswell:["legswell"],duration:["onset"],smear:[],hrt:["meds"],rhesus:[],clots:["heavy"],heavy:["cycle","vagbleed"],stiff:["seizure"],neck:["seizure","stiff"],bleedrisk:["surgery","vagbleed"],driving:[],exercise:["better","worse"],antenatal:["gest"],waters:["thirst"],orthopnoea:["sleep"],fluctuate:["worse","better","timing"],postictal:["better"],allergy:["meds"],drugs:["meds"],sti:["sexhx"],safety:["worse","home","explain","surgery"],summary:["explain"],else:["bowel"],check:["explain"],scalp:["hair"],jaw:["fluctuate"],wish:["home","explain","obshx"],galact:["thirst"],sweats:[],contraception:["meds"],legswell:["weak"],expect:["explain"],concerns:["mood"],contact:["diet"],injury:["headache"]};
const EX=[
["obs","Vital signs",/\b(vital\w*|observations?|obs\b|temperature|blood pressure|bp\b|pulse|heart rate|oxygen|saturation|sats|respiratory rate)\b/,"Temperature 36.7 °C, pulse 74/min regular, blood pressure 122/76 mmHg, respiratory rate 14/min, SpO₂ 98% on air."],
["general","General appearance",/\b(general (appearance|inspection|examination|look)|inspect\w*|look at the patient|hands|nails|clubbing|conjunctiv\w+|pallor)\b/,"Looks well, no pallor, jaundice, cyanosis or clubbing."],
["chest","Chest and lungs",/\b(chest|lungs?|breath sounds|respiratory|percuss\w*|auscultat\w* (the )?(chest|lungs?)|listen to (your|the|his|her) (chest|lungs?))\b/,"Trachea central, equal expansion, resonant percussion, clear breath sounds on both sides."],
["heart","Heart",/\b(heart( sounds)?|cardi\w+|cardiovascular|murmurs?|jugular|jvp|carotids?|bruits?)\b/,"Normal heart sounds, no murmur, no carotid bruit, jugular pressure not raised."],
["abdo","Abdomen",/\b(abdom\w+|belly|stomach|tummy|flanks?|loins?|spleen|palpate (the )?(abdomen|uterus)|uterus|fundal height|fundus of the uterus|lie|presentation)\b/,"Soft, not tender, no mass, normal bowel sounds."],
["legs","Legs",/\b(legs?|calf|calves|ankles?|oedema|edema|dvt)\b/,"No swelling, no calf tenderness."],
["cranial","Cranial nerves and eyes",/\b(cranial nerves?|pupils?|eye movements?|visual (fields?|acuity)|eyes?|ptosis|upward gaze|look up|fac(e|ial) (movement|weakness|power|symmetry)|face)\b/,"Pupils equal and reactive, full eye movements, full visual fields, symmetrical face."],
["fundus","Fundoscopy",/\b(fundoscop\w*|ophthalmoscop\w*|optic discs?|papill\w+|fundi|retina)\b/,"Sharp optic discs on both sides."],
["limbs","Limb neurology",/\b(power|tone|reflex\w*|sensation|coordination|limbs?|arms?|neurolog\w*|babinski|plantar\w*|pronator|drift|strength|rigidity|finger[- ]nose|finger tapping)\b/,"Normal tone, full power, symmetrical reflexes, flexor plantar responses, normal sensation and coordination."],
["gait","Gait",/\b(gait|walk\w*|romberg|pull test|posture)\b/,"Normal gait, Romberg negative."],
["neck","Neck stiffness",/\b(neck stiffness|mening\w+|kernig\w*|brudzinski\w*|neck flexion|stiff neck)\b/,"Neck is supple."],
["gcs","Conscious level and FAST or NIHSS",/\b(gcs|glasgow|conscious\w*|nihss|fast( test)?|orientation|alert\w*|mental state|cognit\w+|mmse|moca)\b/,"GCS 15, fully orientated."],
["thyroid","Thyroid and neck",/\b(thyroid|goitre|goiter|neck lump|lymph\w*|glands?|nodes?)\b/,"No goitre, no enlarged lymph nodes."],
["skin","Skin",/\b(skin|rash|lesions?|hair|hirsut\w*|acne|acanthosis)\b/,"Normal skin."],
["spine","Spine and joints",/\b(spine|back|schober\w*|sacroiliac|lumbar|joints?|straight leg|chest expansion|hips?|shoulders?|musculoskeletal)\b/,"Full, painless movement."],
["temporal","Temporal arteries",/\b(temporal arter\w+|temples?|scalp)\b/,"Pulsatile, not tender."],
["speculum","Speculum examination",/\b(speculum|cervix|vaginal examination|look at the cervix|cervical os)\b/,"Normal vulva, vagina and cervix, no bleeding."],
["bimanual","Bimanual examination",/\b(bimanual|pelvic exam\w*|adnex\w*|cervical (motion|excitation)|internal exam\w*|pelvis)\b/,"Uterus of normal size, no adnexal mass, no cervical motion tenderness."],
["breast","Breasts",/\b(breasts?|axill\w+)\b/,"No lump, no nipple discharge."],
["fetal","Fetal heart",/\b(f(o)?etal heart\w*|fhr|doppler|pinard|baby's heart\w*|heart\w* of the baby)\b/,"Not relevant in this patient."],
["rectal","Rectal and perianal examination",/\b(rectal|perianal|anal|anus|back passage|pr exam\w*)\b/,"Normal."],
["joint","Hands, feet and joints",/\b(hands?|fingers?|wrists?|knees?|toes?|foot|feet|(swollen|affected|painful) joints?|tinel\w*|phalen\w*|monofilament|wound|foot pulses)\b/,"No swelling, full movement."],
["throat","Mouth and throat",/\b(throat|tonsils?|pharynx|uvula|mouth|tongue|oral cavity)\b/,"Moist, not red, tonsils normal."],
["ear","Ears and hearing",/\b(ears?|otoscop\w*|ear canal|hearing|rinne|weber|tuning fork)\b/,"Normal ear canals and eardrums, normal hearing."],
["dix","Positional test, nystagmus and head impulse",/\b(dix\w*|hallpike|positional (test|manoeuvre)|head impulse|hints|nystagmus)\b/,"No nystagmus."],
["growth","Growth chart and development",/\b(growth|centiles?|percentiles?|head circumference|milestones?|development\w*)\b/,"Along the 50th centile, normal development."],
["bmi","Height, weight and BMI",/\b(bmi|weigh|weight|height|waist)\b/,"BMI 24 kg/m²."]
];
const TS=[
["ecg","ECG",/\b(ecg|ekg|electrocardio\w*)\b/,"Sinus rhythm, no abnormality."],
["glucose","Blood glucose",/\b(glucose|blood sugar|sugar)\b/,"5.4 mmol/L (97 mg/dL)."],
["fbc","Full blood count",/\b(fbc|cbc|full blood count|complete blood count|blood count|ha?emoglobin|platelets?)\b/,"Normal."],
["crp","CRP and ESR",/\b(crp|esr|c[- ]reactive|sedimentation|inflammat\w+ (markers?|blood)|inflammatory markers?)\b/,"Normal."],
["renal","Kidney function and electrolytes",/\b(electrolytes?|kidney (function|test\w*)|renal function|u ?and ?e|u&e|creatinine|sodium|potassium|calcium|magnesium|urea)\b/,"Normal."],
["liver","Liver tests",/\b(liver|lfts?|transaminases?|alt|ast|bilirubin)\b/,"Normal."],
["tft","Thyroid function",/\b((check|test) (your |the |her |his )?thyroid|tsh|tfts?|thyroid (function|test\w*|blood\w*)|t4)\b/,"TSH normal."],
["b12","B12, folate and ferritin",/\b(b ?12|folate|ferritin|iron( studies)?|vitamin)\b/,"Normal."],
["hba1c","HbA1c",/\b(hba1c|a1c|glycated)\b/,"5.4%."],
["lipids","Lipids",/\b(lipids?|cholesterol|ldl)\b/,"Normal."],
["coag","Clotting",/\b(coag\w*|clotting|inr|prothrombin|fibrinogen|aptt)\b/,"Normal."],
["trop","Troponin",/\b(troponins?)\b/,"Not raised."],
["dd","D-dimer",/\b(d[- ]?dimers?)\b/,"Not raised."],
["bnp","NT-proBNP",/\b(bnp|nt[- ]?pro)\w*\b/,"Not raised."],
["abg","Arterial blood gas",/\b(abg|blood gas\w*|arterial)\b/,"Normal."],
["hcg","Pregnancy test and hCG",/\b(pregnancy test|b?-?hcg|beta[- ]?hcg)\b/,"Negative."],
["urine","Urine test",/\b(urin\w+|dipstick|albumin\w*|protein(uria)?|protein[- ]creatinine)\b/,"Normal."],
["group","Blood group and crossmatch",/\b(blood (group|type)|group and (save|screen)|cross ?-?match\w*|rhesus|antibod(y|ies) screen)\b/,"O positive, no antibodies."],
["cxr","Chest X-ray",/\b(chest x[- ]?ray|cxr|chest radiograph|x[- ]?ray (of )?(the |your )?chest)\b/,"Normal."],
["ctpa","CT pulmonary angiography",/\b(ctpa|ct pulmonary|pulmonary angio\w*|ct angio\w* of the (chest|lung\w*))\b/,"No embolism."],
["ctchest","CT of the chest",/\b(ct (scan )?(of )?(the |your )?(chest|thorax|lungs?)|chest ct|thoracic ct)\b/,"Normal."],
["cthead","CT of the head",/\b(ct (scan )?(of )?(the |your |his |her )?(head|brain|skull)|(head|brain|cranial) ct|ct angio\w*|cta|non[- ]?contrast ct|ct scan|ct)\b/,"Normal."],
["mri","MRI",/\b(mri|magnetic resonance|mr angio\w*|venograph\w*)\b/,"Normal."],
["lp","Lumbar puncture",/\b(lumbar puncture|lp|spinal tap|csf|cerebrospinal)\b/,"Normal pressure and cell count."],
["eeg","EEG",/\b(eeg|electroenceph\w*)\b/,"Normal."],
["emg","Nerve stimulation and EMG",/\b(emg|nerve (conduction|stimulation)|repetitive|single[- ]fib\w+)\b/,"Normal."],
["achr","Specific antibodies",/\b(achr|acetylcholine|musk|antibod\w+|autoantibod\w+|ana|anca)\b/,"Negative."],
["ice","Ice pack test",/\b(ice(d)?[- ]?(pack|test)?)\b/,"No change."],
["dat","DaT scan",/\b(dat ?-?scan|spect|dopamine transporter)\b/,"Normal."],
["tvus","Transvaginal ultrasound",/\b(transvaginal|tvus|vaginal ultrasound|pelvic ultrasound|ultrasound( scan)?( of)?( the| your)?( pelvis| womb| uterus| ovaries)?|sonograph\w*)\b/,"Normal uterus and ovaries."],
["horm","Hormone profile",/\b(hormon\w*|fsh|lh|testosterone|androgens?|prolactin|o?estradiol|progesterone|17[- ]?oh\w*|dhea\w*|amh)\b/,"Normal."],
["swab","Swabs and cultures",/\b(swabs?|strep\w*|rapid test|naats?|chlamydia|gonorrh\w+|cultures?)\b/,"Negative."],
["ctg","CTG",/\b(ctg|cardiotocogra\w+|fetal monitoring)\b/,"Not relevant in this patient."],
["biopsy","Biopsy or tissue sample",/\b(biops\w+|pipelle|histolog\w*|hysteroscop\w*|endometrial sampl\w*|tissue sample|bronchoscop\w*)\b/,"No sample available yet."],
["stool","Stool tests",/\b(stool\w*|faecal|fecal|calprotectin|ova)\b/,"Normal."],
["scope","Endoscopy",/\b(colonoscop\w*|endoscop\w*|gastroscop\w*|ileocolonoscop\w*)\b/,"Normal."],
["celiac","Coeliac antibodies",/\b(coeliac|celiac|transglutaminase|ttg)\b/,"Negative."],
["spiro","Spirometry",/\b(spirometr\w*|lung function|fev ?1?|peak flow)\b/,"Normal."],
["echo","Echocardiography",/\b(echo\w*|heart ultrasound)\b/,"Normal ventricles and valves."],
["hla","HLA-B27",/\b(hla\w*( ?-?b ?27)?|b27)\b/,"Negative."],
["xspine","X-ray of spine or pelvis",/\b(x[- ]?rays?|radiographs?)\b/,"Normal."],
["ctabd","CT of abdomen and pelvis",/\b(ct (scan )?(of )?(the |your |her |his )?(abdomen|belly|pelvis|tummy)|(abdominal|staging) ct|ct (for )?staging)\b/,"Normal."],
["dexa","Bone density scan",/\b(dexa|dxa|bone (density|scan|mineral)|densitometr\w*|frax)\b/,"Normal."],
["urate","Uric acid",/\b(uric( acid)?|urate)\b/,"Normal."],
["aspir","Joint aspiration",/\b((take|draw|get|remove) .{0,14}fluid .{0,14}(knee|joint|toe)|(joint|knee) (fluid|puncture|tap)|aspirat\w*|joint fluid|synovial|crystals?|arthrocent\w*|joint puncture)\b/,"Clear fluid, no crystals, no bacteria."],
["ra","Rheumatoid factor and anti-CCP",/\b(rheumatoid( factor)?|rf|anti[- ]?ccp|ccp|citrullin\w*)\b/,"Negative."],
["psg","Sleep study",/\b(sleep (study|lab\w*|latency)|polysomnogra\w*|mslt|polygraph\w*)\b/,"Normal."],
["gene","Genetic test",/\b(genetic\w*|gene test|dna test|cag|karyotyp\w*|chromosom\w*|brca)\b/,"Not available today."],
["mammo","Mammogram",/\b(mammogra\w*|breast (ultrasound|imaging|scan))\b/,"Normal."],
["ogtt","Glucose tolerance test",/\b(ogtt|glucose tolerance|tolerance test|sugar test in pregnancy)\b/,"Normal."],
["trav","Malaria and dengue tests",/\b(malaria|dengue|blood film|thick (and thin )?film|ns1)\b/,"Negative."],
["tum","Tumour markers",/\b(ca ?-?125|tumou?r markers?|cea|he4)\b/,"Normal."],
["ck","Creatine kinase",/\b(ck|cpk|creatine kinase|muscle enzymes?)\b/,"Normal."],
["ffn","Cervical length and fibronectin",/\b(fibronectin|cervical length|length of the cervix|amniotic fluid test|igfbp\w*|pamg\w*|membrane test)\b/,"Not relevant in this patient."],
["semen","Semen analysis",/\b(semen|sperm\w*)\b/,"Not available."],
["hsg","Tubal patency test",/\b(hsg|hysterosalping\w*|tubal (patency|test)|hycosy)\b/,"Not available."],
["sero","Infection antibodies",/\b(serolog\w*|igg|igm|torch|(varicella|toxoplasm\w*|cmv|rubella|hiv|syphilis|hepatitis) ?(test|antibod\w*|screen\w*|igg)?)\b/,"Negative."],
["abpm","Blood pressure at home or over 24 hours",/\b(24[- ]hours?|ambulatory|abpm|hbpm|home (blood pressure|readings?|monitoring)|blood pressure (at|from) home)\b/,"Not available today."],
["xlimb","X-ray of the joint or limb",/\b(x[- ]?rays? (of )?(the |your |his |her |both )?(hands?|foot|feet|knees?|hips?|wrists?|toes?|joints?)|(hand|foot|knee|hip|wrist) x[- ]?rays?)\b/,"Normal."],
["ket","Ketones and lactate",/\b(ketones?|lactate)\b/,"Normal."],
["tempus","Temporal artery ultrasound",/\b((temporal|artery) .{0,12}(ultrasound|biopsy)|halo)\b/,"Normal."]
];
const exP=Object.fromEntries(EX.map(x=>[x[0],x])),tsP=Object.fromEntries(TS.map(x=>[x[0],x]));
function norm(s){return(" "+s.toLowerCase()+" ").replace(/[’‘`]/g,"'").replace(/\b(can)'?t\b/g,"can not").replace(/\bwon't\b/g,"will not").replace(/n't\b/g," not").replace(/\bi'm\b/g,"i am").replace(/'re\b/g," are").replace(/'ve\b/g," have").replace(/'ll\b/g," will").replace(/'d\b/g," would").replace(/\b(what|it|that|there|who|where|how|he|she|when)'s\b/g,"$1 is").replace(/\blet's\b/g,"let us").replace(/\b(gonna)\b/g,"going to").replace(/\b(wanna)\b/g,"want to").replace(/\bmummy|mum|mom\b/g,"mother").replace(/\bdad\b/g,"father").replace(/[^a-z0-9'&\- ,.?!]/g," ").replace(/[.?!]+/g," . ").replace(/\s*,\s*/g,", ").replace(/\s+/g," ").trim()}
// typo repair against words the engine knows
const VOC=new Set();for(const s of[...I.map(x=>x[1]),...EX.map(x=>x[2]),...TS.map(x=>x[2])].map(r=>r.source))for(const w of s.replace(/\\[a-z]\??[*+]?/g," ").match(/[a-z]{6,}/g)||[])VOC.add(w);
for(const w of"difficulty difficulties breathing bleeding headache headaches temperature medication medications allergies allergic operation operations started starting morning because between should really little please anything something nothing everything yourself another problem problems medical history symptoms patient doctor student before during through without having getting feeling thinking about people around within weekend evening tomorrow yesterday general usually currently recently exactly normally happened brought bringing coming affected talking immune sleeps washes forgot coping medial worried interval inject injection injections camping turning slower cramps wasted feeding sweaty spared waiting palate suction bloods organs simple bridging relief lining smelling misses postnatal shared fungus watery content discuss discusses acting scales cushing summary summarise looser butter recall meaning tighter stains lively combing breeding sleepy worries internal infections median".split(" "))VOC.add(w);
const VL=[...VOC];
function near(a,b){if(Math.abs(a.length-b.length)>1||a[0]!==b[0])return false;let i=0;while(i<a.length&&a[i]===b[i])i++;const x=a.slice(i),y=b.slice(i);return x.slice(1)===y.slice(1)||x===y.slice(1)||x.slice(1)===y||(x[0]===y[1]&&x[1]===y[0]&&x.slice(2)===y.slice(2))}
const known=w=>VOC.has(w)||VL.some(v=>v.length>=5&&w.startsWith(v)||v.startsWith(w));
const fix=t=>t.replace(/[a-z]{6,}/g,w=>{if(known(w))return w;const c=VL.filter(v=>near(w,v));return c.length===1?c[0]:w});
const ALIAS=[[/\bthroat\b.{0,20}\b(start\w*|begin|began)\b|\b(when|how long|since) .{0,34}throat\b/,"onset","mouth"],[/\b(urin\w*|bladder|kidney) infections? .{0,8}(before|in the past|last year)\b/,"before","urine"],[/\b(do|does|did|how (often|much)( do| does)?) (you|he|she|they) .{0,12}(exercise|do (any )?(sports?|exercise)|work out)\b|\bphysical(ly)? activ\w*/,"exercise"],[/\b(erection\w*|erectile|impoten\w*|sex life|libido)\b/,"sexhx","pmh"],[/\b(class|school|nursery|kindergarten|day ?care|classmates?) .{0,24}(ill|sick|infection\w*)\b|\b(ill|sick) .{0,16}(class|school|nursery|kindergarten)\b|\b(goes|go) to (a )?(nursery|kindergarten|day ?care)\b/,"contact"],[/\b(anyone|anybody|someone|somebody) .{0,24}\b(been|is|are|was) (ill|sick|unwell)\b/,"contact","home"],[/\b(hurt\w*|pain\w*|burn\w*|sting\w*|cry|cries|crying) .{0,24}(pees?|peeing|urinat\w*|wees?|goes to the toilet|pass\w* (urine|water))\b/,"urine"],[/\b(urine|pee) .{0,14}(smell\w*|colou?r)\b|\bsmell\w* .{0,14}(urine|pee)\b/,"urine","smell"],[/\b(wet|wets|wetting) (himself|herself|yourself|the bed|(his|her|your) (pants|bed))\b|\bdry at night\b/,"incontinence"],[/\b(take|takes|taken|taking|took|on|use|used) (any |some )?(steroids?|cortisone|prednisolone|iron|vitamins?|insulin|antibiotics?)\b/,"meds"],[/\bbreath\w* .{0,10}(fast|faster|quick\w*|heav\w*|normal\w*)\b|\b(fast|quick|rapid|heavy|noisy) breathing\b/,"breath"],[/\bbloat\w*/,"bellypain"],[/\bcrav\w*|\b(eat|chew)\w* ice\b/,"appetite"],[/\b(wounds?|sores?|blisters?|fungus) .{0,20}(foot|feet|toes?|skin)\b/,"skin"],[/\b((ear|chest|throat|lung|skin) infections?|tonsillitis|an(a)?emi[ac]|pneumonia|earaches?) .{0,8}(before|in the past|last year)\b/,"before","contact"],[/\bin the family\b/,"family","pmh"],[/\b(wake|woke|waking) .{0,60}(breath\w*|gasp\w*|air)\b/,"orthopnoea","sleep"],[/\bwhere (are|will|did|have|were) you (going|go|been|travel\w*|fly\w*|stay\w*)\b/,"travel","site"],[/\b(fallen|fall|fell) (before|already|in the past|other times)|\b(other|previous|earlier) falls\b|\b(broken|break|broke) .{0,14}(bones?|anything|something) ?(before|in the past)?\b/,"before","balance"],[/\b(noticed|had|have|any) (any )?bleeding\b(?! (after|between|from|during))/,"bleedrisk"],[/\bnapp(y|ies)\b/,"urine"],[/\b(fall\w*|fell|drop\w* off to) asleep\b/,"sleep","balance"],[/\bsnor\w*/,"sleep"],[/\b(new|sexual|many|several|other) partners?\b/,"sexhx","home"],[/\bcolou?r .{0,24}(fluid|waters?|liquid)\b/,"waters","eyepain"],[/\b(he|she|baby|child) (is |been )?(drink\w*|feed\w*|eat\w*) (enough|well|less|normally|properly)|\b(is|does|has) (he|she|the baby) .{0,12}(drink\w*|feed\w*)\b/,"appetite","alcohol"],[/\b(turn\w*|go|gone|went|get|lips?) .{0,10}blue\b/,"breath"],[/\bwhat (does|did|do) (he|she|you) .{0,16}eat\b/,"diet"],[/\b(birth ?weight|weigh\w* .{0,14}birth|born)\b/,"obshx","weight"],[/\b(words?|sentences?) (does|can|did) (he|she)|(he|she) (say|says|speak|talk)\w* .{0,14}(words?|sentences?)\b/,"speech"],[/\bhav(e|ing) sex\b|\bsleep\w* with (someone|anyone|him|her|your)\b/,"sexhx","sleep"]];
function intents(t){const r=intents0(t);for(const[re,id,off]of ALIAS)if(re.test(t)){if(!r.includes(id))r.push(id);const i=r.indexOf(off);if(i>=0)r.splice(i,1)}return r}
function intents0(t){let r=ORDER.filter(k=>{if(k==="hello"||k==="more")return t.split(" . ").some(x=>P[k].test(x.trim()));return P[k].test(t)});const h=new Set();for(const k of r)for(const x of HIDE[k]||[])h.add(x);return r.filter(k=>!h.has(k))}
const DOEX=/\b(i|we)\b.{0,30}\b(examine|check|look at|listen|feel|palpate|measure|take|test|inspect|perform|assess|do|see|like|want|need|going to)\b|^(examine|check|measure|inspect|palpate|listen|look at|perform|assess|take|do|order|request|arrange|get)\b/;
const DOTS=/\b(i|we|you)\b.{0,40}\b(order|arrange|request|do|need|like|want|get|have|take|run|perform|send|recommend|suggest|start with|going to|will|would|should|could)\b|^(order|arrange|request|do|get|send|run|perform|take)\b/;
const ASK=/\b(have|has|had|did|do|does|are|is|was|were|any|when|what|where|how|which|who|why|can|could|would|will) (you|your|he|she|they|it|the|any|there|other|been|this|that|anyone|anything)\b/;
const BLOOD=["glucose","fbc","crp","renal","liver","tft","b12","hba1c","lipids","coag","trop","dd","bnp","abg","achr","ice","horm","group","hla","urate","ra","gene","tum","ck","sero","trav","ket","celiac","hcg"];
/* Learned part: a small table says how strongly each word, and each rule above, points to a topic. No network. */
const FORM={};for(const l of `be:is are was were been being am|have:has had having got|do:does did done doing|go:goes went gone going|get:gets getting gotten|take:takes took taken taking use uses used using|feel:feels felt feeling|start:starts started starting begin begins began begun beginning|come:comes came coming|think:thinks thought thoughts believe suspect suspicion guess theory|see:sees saw seen seeing sight eyesight vision visual|eat:eats ate eaten eating|drink:drinks drank drunk drinking|sleep:sleeps slept sleeping asleep|wake:wakes woke woken waking|lose:lost loses losing loss|fall:falls fell fallen falling|bite:bit bitten biting|break:broke broken breaking|hear:hears heard hearing|forget:forgot forgets forgetful forgotten|know:knows knew known|move:moves moved moving movement movements|worse:worsen worsens worsened worst aggravate aggravates stronger|better:improve improves improved ease eases eased easier relieve relieves relieved relief|pain:pains painful hurt hurts hurting sore ache aches aching tender discomfort|belly:tummy stomach abdomen abdominal|med:medicine medicines medication medications medicament medicaments tablet tablets pill pills|disease:diseases illness illnesses condition conditions disorder disorders|sick:ill unwell|child:children kid kids|trouble:troubles difficulty difficulties problem problems hard difficult struggle issue issues|speak:speech speaking talk talking spoke words|tired:tiredness exhausted exhaustion fatigue worn|swell:swelling swellings swollen swells puffy|someone:anyone anybody somebody|surgery:surgeries operation operations operated surgical|worry:worried worries worrying concern concerns concerned afraid scared scaring scares fear fears frighten frightened frightens frightening|expect:expects expectation expectations hope hoping hoped|stool:stools poo poop bowel bowels|urine:pee peeing wee urinate urinating urination|period:periods menstrual menstruation|pregnant:pregnancy pregnancies|sex:sexual sexually intercourse|cold:freeze freezing|light:lights|walk:walking walked walks|remember:remembers recall remembering|breath:breathe breathing breathless|cough:coughs coughing coughed|sweat:sweats sweating sweaty|dizzy:dizziness lightheaded|vomit:vomited vomiting|nausea:nauseous nauseated|itch:itching itchy itches|bleed:bleeds bled bleeding blood bloody|weak:weakness weaker|numb:numbness|tingle:tingling|shake:shakes shook shaking tremble trembling tremor twitching|stiff:stiffness|clot:clots thrombosis thromboses|leg:legs calf calves|foot:feet ankle ankles|hand:hands finger fingers|arm:arms|eye:eyes|relative:relatives parents mother father siblings sister brother sisters brothers|smoke:smokes smoked smoking smoker cigarettes cigarette|travel:travelled traveled travelling trip trips journey vacation holiday abroad|work:works worked working job profession professionally employed|stress:stressed stressful|happen:happens happened happening|change:changes changed changing different|help:helps helped helping|notice:noticed noticing|often:frequently frequent regularly|last:lasts lasted lasting|colour:color colours colors|dream:dreams|deliver:delivery deliveries birth births|hormone:hormones hormonal|allergy:allergies allergic tolerate|vaccine:vaccines vaccinated vaccination vaccinations|summary:summarise summarize recap|yourself:himself herself|now:currently moment|baby:babies|headache:headaches migraine migraines|lately:recently recent|usual:normal normally usually|attack:attacks episode episodes|previous:previously earlier past before|week:weeks|day:days daily|hour:hours|minute:minutes seconds`.split("|")){const[a,b]=l.split(":");for(const w of b.split(" "))FORM[w]=a}
const word=w=>{if(FORM[w])return FORM[w];if(w.length>5)w=w.replace(/(ing|ed|ly|es)$/,"");return w.length>3?w.replace(/s$/,""):w};
const words=t=>(t.match(/[a-z0-9]+/g)||[]).map(word);
let KT=null,TW=null;const CH="ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789!#%&()*+,-./:;<=>?@[]^_{|}~";
function model(topics,text){KT=topics.split(" ");TW=new Map();for(const l of text.trim().split(/\r?\n/)){const i=l.indexOf(" "),r=l.slice(i+1),a=[];for(let j=0;j<r.length;j+=3){let q=CH.indexOf(r[j+2])-44;if(q>=0)q++;a.push(CH.indexOf(r[j])*12+CH.indexOf(r[j+1]),q*.1)}TW.set(l.slice(0,i),a)}}
function guess(t,rules){if(!TW)return[];const f=new Map();const L=words(t);L.forEach((w,i)=>{f.set("w:"+w,1);if(i)f.set("b:"+L[i-1]+"_"+w,.5)});for(const r of rules||intents(t))if(r!=="hello")f.set("r:"+r,1.6);let n=0,known=0;for(const x of f.values())n+=x*x;const z=new Float64Array(KT.length);for(const[k,x]of f){const a=TW.get(k);if(!a)continue;known++;for(let j=0;j<a.length;j+=2)z[a[j]]+=a[j+1]*x*3/Math.sqrt(n)}if(!known)return[];const m=Math.max(...z);let s=0;const p=Array.from(z,v=>{const y=Math.exp(v-m);s+=y;return y});return p.map((y,i)=>({id:KT[i],s:y/s})).sort((a,b)=>b.s-a.s)}
const SURE=.3,STRONG=.4;
/* a body part named on its own: shows what this station has for it, else the first in the list */
const NAMED={neck:"neck stiffness",thyroid:"thyroid",spine:"spine",general:"general appearance",temporal:"temporal arteries",cranial:"cranial nerves",gait:"gait",dix:"dix hallpike",rectal:"rectal",speculum:"speculum",abdo:"abdomen",limbs:"limbs",gcs:"gcs",chest:"chest",joint:"wrists",throat:"throat",legs:"legs",fetal:"fetal heart",skin:"skin",obs:"vital signs",ear:"ears",heart:"heart"};
const PART=[[/\bneck\b/,["neck","thyroid","spine"]],[/\bhead\b/,["temporal","general","cranial"]],[/\b(nose|sinus\w*)\b/,["ear","throat","cranial"]],[/\b(balance|dizz\w+)\b/,["gait","dix"]],[/\b(vision|sight|nerves?|jaw)\b/,["cranial","temporal"]],[/\b(rectum|prostate|bottom|anus)\b/,["rectal","abdo"]],[/\b(vagina\w*|vulva\w*|genital\w*|perineum|private parts?)\b/,["speculum"]],[/\b(liver|kidneys?|bladder|groin|hernia\w*|testic\w*|pelvic|bump|womb)\b/,["abdo"]],[/\bfundus\b/,["abdo"]],[/\b(muscles?|sensory|motor|touch|vibration)\b/,["limbs"]],[/\b(memory|orientated)\b/,["gcs"]],[/\b(baby|babies|fetus|foetus)\b/,["fetal","abdo","general"]],[/\blips?\b/,["throat","skin"]],[/\bbreath\w*\b/,["chest"]],[/\b(elbows?|swelling|swollen)\b/,["joint","legs"]],[/\b(body|whole|everything|appearance|general|look at)\b/,["general"]]];
function create(st){
 const h=st.h||{},cc=st.cc||[],said={},hits=new Set(),log=[];let last=null,miss=0,cue=0,turn=0;
 const X=(st.x||[]).map(([id,re,say,always])=>({id,re,say,always}));
 const inList=m=>new Set((st.list||[]).filter(l=>(l[3]==="M")===m).flatMap(l=>l[1].split(/[|&]/))),adv=inList(true),his=inList(false);
 const advice=id=>!his.has(id),HQ=/^(and |so |also )?(do|does|did|have|has|are|is|was|were|any|how (much|many|often|is|are|do)|when|what|where|who|which)\b/,NHQ=/\b(thought|think|consider\w*|want|like|ready|willing|know|heard|try|tried|help)\b/;
 const DF={...DEF},NG={...N};if(st.inf)for(const k in DF){const v=DF[k];if(v&&!TALK.includes(k)&&!GENERIC.includes(k)&&/\b(I|my|me)\b/i.test(v))DF[k]=/^(No\b|I (do not|have not|never)|Not )/.test(v)?"Not that I know of.":"I would have to ask."}if(st.inf)for(const k in NG)if(NG[k])NG[k]=NG[k].replace(/\bmy\b/g,st.inf);
 // standard answers about periods, pregnancy and children that fit age, sex and pregnancy
 if(!st.data){const w=st.door||"",f=st.p.sex==="f",age=st.p.age,fit=(lmp,preg,contraception,wish)=>{const n={lmp,preg,contraception,wish};for(const k in n)if(n[k])DF[k]=n[k]},wk=/(\S+) weeks pregnant/.exec(w);
  if(st.inf){const he=st.inf==="his";fit(he?"He is male, doctor.":"I would have to ask.",he?"He is male, doctor.":"Not that I know of.","I do not know anything about that.","I do not know.")}
  else if(!f)fit("I am a man, doctor.","I am a man, doctor.",age>54&&"No, we do not need that any more.",age>49&&"No, not any more.");
  else if(/gave birth|after the birth|month-old baby/.test(w))fit("Not since the birth.","No, I have just had a baby.","Not yet. I wanted to ask about that.","Not now. I have just had one.");
  else if(st.h&&st.h.gest||wk||/\b(is|months|weeks) pregnant|expecting/.test(w))fit(wk?"Before the pregnancy. I am "+wk[1]+" weeks now.":"Before the pregnancy.","Yes, I am pregnant.","Not now, I am pregnant.","First this baby.");
  else if(age>52)fit("Years ago. I am past the menopause.","No, not at my age.","No, not any more.","No, not at my age.");
  else if(age>44)fit(null,null,null,"No, not any more.")}
 if(st.inf&&DF.alcohol)DF.alcohol="No.";const ans=k=>k in h?h[k]:DF[k]!=null?DF[k]:null;
 const main=v=>Array.isArray(v)?v[0]:v;
 const find=(kind,t)=>{const L=kind==="ex"?EX:TS,own=(kind==="ex"?st.ex:st.ts)||{},out=[];
  for(const[k,,re]of L)if(re.test(t))out.push(k);
  for(const k in own)if(own[k].re&&own[k].re.test(t)&&!out.includes(k))out.push(k);
  let r=out;if(kind==="ts"){if(r.some(k=>["ctchest","ctpa"].includes(k)))r=r.filter(k=>k!=="cthead");if(r.includes("ctabd"))r=r.filter(k=>k!=="cthead");if(r.includes("ogtt"))r=r.filter(k=>k!=="glucose");if(r.includes("xspine")&&(own.xlimb||r.includes("xlimb"))&&!/spine|pelvi|back|chest/.test(t)){r=r.filter(k=>k!=="xspine");if(!r.includes("xlimb"))r.push("xlimb")}if(r.includes("mammo"))r=r.filter(k=>k!=="tvus");if(r.includes("ra")||r.includes("sero"))r=r.filter(k=>k!=="achr");if(r.includes("sero")&&!own.sero)r=r.filter(k=>k!=="sero"||r.length===1);if(r.includes("cxr"))r=r.filter(k=>k!=="xspine");if(r.includes("tempus"))r=r.filter(k=>k!=="tvus"&&k!=="biopsy");if(r.includes("ice"))r=r.filter(k=>k==="ice"||k!=="b12");if(r.includes("celiac")||r.includes("group"))r=r.filter(k=>k!=="achr");if(r.includes("tft"))r=r.filter(k=>k!=="horm");if(r.includes("echo"))r=r.filter(k=>k!=="tvus");if(r.includes("abg"))r=r.filter(k=>k!=="tempus")}
  else{if(r.includes("fetal"))r=r.filter(k=>k!=="heart");if(r.includes("temporal"))r=r.filter(k=>k!=="skin");if(r.includes("neck"))r=r.filter(k=>k!=="thyroid");if(r.includes("fundus"))r=r.filter(k=>k!=="abdo"&&k!=="cranial"||/abdom|eye mov|pupil/.test(t))}
  if(kind==="ex"&&r.includes("throat")&&!own.throat){const o=["ear","cranial","general"].find(k=>own[k]&&/throat|tongue|tonsil|mouth/i.test(own[k].text||own[k]));if(r.some(k=>k!=="throat"&&own[k]))r=r.filter(k=>k!=="throat");else if(o)r=[o]}
  const names=[];if(kind==="ts"){
   if(/\bx-? ?rays?\b/.test(t)&&!/spine|spinal|pelvi|back|chest|thora|lung|hand|foot|feet|knee|hip|joint|wrist|limb|leg|arm|toe|sacro/.test(t)&&!own.xspine&&!own.xlimb){r=r.filter(k=>k!=="xspine"&&k!=="xlimb"&&k!=="cxr");if(own.cxr)r.push("cxr");else names.push({kind,id:"which",label:"X-ray",text:"Which part of the body? Please say it."})}
   if(r.includes("tvus")&&!own.tvus&&!/vagin|pelvi|ovar|uter|womb|gyn/.test(t)){r=r.filter(k=>k!=="tvus");names.push({kind,id:"which",label:"Ultrasound",text:"Which part of the body? Please say it."})}
   if(/\bbloods?( tests?| samples?| work)?\b/.test(t.replace(/blood (pressure|count|sugar|glucose|gas\w*|cultures?|group|film|type)/g,""))&&!r.some(k=>BLOOD.includes(k)))names.push({kind,id:"which",label:"Blood tests",text:"Which ones? Please name them, for example blood count, CRP or kidney function."})}
  return names.concat(r.map(k=>{hits.add((kind==="ex"?"e:":"t:")+k);const d=(kind==="ex"?exP:tsP)[k],o=own[k];return{kind,id:k,label:(o&&o.label)||(k==="tvus"&&!/GYN/.test(st.c)?"Ultrasound":d&&d[1])||k,text:o?(o.text||o):d[3]}}))};
 const find0=t=>EX.some(x=>x[2].test(t))||TS.some(x=>x[2].test(t));
 function patient(raw){turn++;const t=fix(norm(raw)),out={say:[],cards:[],ids:[]};let ks=[];const near3=[];let xs=X.filter(x=>x.re.test(t));
  for(const seg of raw.split(/(?<=[.?!])\s+/)){const u=fix(norm(seg));if(!u)continue;let k=intents(u);
   const ask=/\?/.test(seg)||ASK.test(u)||/\b(any|tell me|describe|ask (you|about)|what about|how about|and (your|the))\b/.test(u);
   const st1=k.includes("summary")||(!ask||k.includes("explain")&&!/\?/.test(seg))&&u.split(" ").length>4&&/^(i|we|it|this|that|these|the|so|yes|no|ok|okay|well|if|you|but|and|then|there|because|your|good|great|alright|right|first|now|after|do not|come|give|keep|drink|call)\b/.test(u);
   const G0=!X.some(x=>x.re.test(u))&&!(DOEX.test(u)&&find0(u))?guess(u,k):[];
   if(st1||k.includes("family"))k=k.filter(x=>TALK.includes(x)||!st1&&x==="family");
   if(G0.length){const G=G0.filter(x=>x.id==="none"||!st1||TALK.includes(x.id)),g=G[0],P=Object.fromEntries(G0.map(x=>[x.id,x.s])),real=k.filter(x=>x!=="hello"),pr=real.reduce((a,x)=>a+(P[x]||0),0);
    if(g&&g.id!=="none"){if(!real.length){if(g.s>=SURE)k.push(g.id)}
     else if(!k.includes(g.id)){if(real.length<3&&g.s>=STRONG&&pr<g.s*.5)k=[g.id,...k.filter(x=>x==="hello"||x==="intro")]}
     else if(g.s>=.85&&!GENERIC.includes(g.id)&&!TALK.includes(g.id))k=k.filter(x=>x===g.id||TALK.includes(x)||GENERIC.includes(x)||(P[x]||0)>=.03)}
    if(!k.some(x=>x!=="hello")&&!st1&&!(g&&g.id==="none"&&g.s>=.5))near3.push(...G.filter(x=>x.s>=.03&&SAY[x.id]).slice(0,4))}
   for(const x of k)if(!ks.includes(x))ks.push(x)}
  if(xs.length&&ks.some(k=>k==="open"||k in h||DF[k]!=null)&&!ks.includes("explain")&&raw.split(/(?<=[.?!])\s+/).every(g=>{const u=fix(norm(g)).trim();return !u||HQ.test(u)&&!NHQ.test(u.replace(/would like/,""))||!X.some(x=>x.re.test(" "+u+" "))}))xs=xs.filter(x=>x.always||!advice(x.id));
  if(ks.includes("bleedrisk")&&ks.some(k=>["vagbleed","bloodstool","haemo"].includes(k))&&!/risk|bruis/.test(t)){if("bleedrisk" in h&&!("vagbleed" in h))ks=ks.filter(k=>!["bloodstool","haemo","vagbleed"].includes(k));else ks=ks.filter(k=>k!=="bleedrisk")}
  if(!xs.length&&!ks.some(k=>!TALK.includes(k))&&/\b(does|did|do) (it|that|this|they) hurt\b|\bis (it|this|that) (painful|sore|tender)\b/.test(t)){const p=["severity","character"].find(k=>k in h&&/\b(ten|hurts?|pain\w*|five|six|seven|eight|nine|stab\w*|burn\w*|dull|knife|cramp\w*|throb\w*|sharp)\b/i.test([].concat(h[k]).join(" ")));if(p)ks.push(p)}
  if(ks.includes("vagbleed")&&!("vagbleed" in h)&&!/vagin/.test(t)){const b=["haemo","bloodstool"].find(k=>k in h);if(b)ks=[...new Set(ks.map(k=>k==="vagbleed"?b:k))]}
  if(/\b(tell me|describe) (a bit |a little )?(more )?(about )?(the|your|this|these|it)\b/.test(t)&&said.open&&!ks.some(k=>!TALK.includes(k)&&!cc.includes(k))){ks=ks.filter(k=>k!=="open"&&!cc.includes(k));ks.push("site","character")}
  else if(/\btell me (more )?about (the|your|this|it)\b/.test(t)&&!ks.length)ks.push("open");
  if(ks.includes("pmh")&&ks.some(k=>k!=="pmh"&&!TALK.includes(k)&&!GENERIC.includes(k))&&/problems? (with|in)\b/.test(t)&&!/\b(medical|other|past|previous|conditions?|illness\w*|diseases?)\b/.test(t))ks=ks.filter(k=>k!=="pmh");
  if(ks.includes("exercise")&&!("exercise" in h)&&("worse" in h||!/better|help|improve/.test(t))&&/\b(exertion|effort|when|during|with|after|on|while)\b/.test(t))ks=[...new Set(ks.map(k=>k==="exercise"?"worse":k))];
  if("exercise" in h&&/\b(exercis\w*|moving|movement|activity)\b/.test(t)&&ks.some(k=>["better","worse","fluctuate"].includes(k)))ks=[...ks.filter(k=>!["better","worse","fluctuate"].includes(k)),"exercise"];
  if(!xs.length&&!ks.some(k=>!TALK.includes(k))&&/\b(any|in|have|feel|feeling) (any )?pain\b/.test(t)){const p=["bellypain","headache","chestpain","backpain"].find(k=>k in h);if(p)ks.push(p)}
  const asks=/\b(have|has|had|did|do|does|are|is|was|were|any|when|what|where|how|which|who|why) (you|your|he|she|they|it|the|any|there|other|been)\b/.test(t)&&!/\b(i|we) (would|will|want|need|am going|are going|should|shall)\b/.test(t);
  const vit=/\b(what|how) (is|are) (the |your |her |his )?(vital\w*|blood pressure|pulse|temperature|heart rate|oxygen\w*|saturation|observations)\b/.test(t);
  const willDo=vit||/\b((i|we) (would|will|want|need|am going|are going|should|shall|recommend|suggest)|(can|could|may) i (now |please |just |quickly )?(examine|check|listen|look|feel|measure|take your|have a look)|(can|could|may|shall|should) (i|we|you) (now |please |just |quickly )?(do|get|order|run|arrange|request|perform|have) (a|an|the|some|another)|let (me|us|'s) (do|get|order|run|arrange|request|perform)|lets (do|get|order|run)|let (me|us) (examine|check|listen|look|feel|measure|take)|(see|show me|look at) (the |his |her |your )?(growth|weight|percentile) ?(chart|curve))\b|^(examine|check|measure|order|request|arrange)\b/.test(t);
  if(willDo&&(!asks||vit)&&!st.noAuto){const e=/\b(examin\w*|listen|look at|feel|palpat\w*|measure|vital\w*|blood pressure|pulse|temperature|inspect\w*|growth|chart|man(oe|eu|o)u?v\w*|hallpike|auscultat\w*|percuss\w*|reflex\w*|fundoscop\w*|speculum|bimanual)\b/.test(t)?find("ex",t):[],s=e.length&&!/\b(test|scan|x-?ray|ecg|ct|mri|bloods?( test)?|ultrasound)\b/.test(t.replace(/blood pressure/g,""))?[]:find("ts",t);
   if(!e.length&&!s.length&&/\b(check|test|assess|have a look)\b/.test(t))e.push(...find("ex",t));
   out.cards=[...e,...s];if(out.cards.length){ks=ks.filter(k=>TALK.includes(k)&&k!=="explain");if(!xs.some(x=>x.say))out.say.push(st.act?"Yes, doctor.":e.length?"Of course, go ahead.":"All right, doctor.")}}
  if(xs.some(x=>x.say)){const keep=ks.filter(k=>TALK.includes(k));if(asks)ks.forEach(k=>keep.includes(k)||hits.add(k));ks=keep}
  const gen=ks.filter(k=>GENERIC.includes(k)),sym=ks.filter(k=>!GENERIC.includes(k)&&!TALK.includes(k)),talk=ks.filter(k=>TALK.includes(k));
  if(/\b(mr|mrs|ms|miss) [a-z]+/.test(t))hits.add("name");const pos=[],neg=[];const mark=k=>{hits.add(k);out.ids.push(k)};
  const again=(k,s)=>{const r=said[k]&&s.length>18?"As I said, "+(/^(I|I'm|I've|Dr)\b|^[A-Z]{2}/.test(s)?s:s[0].toLowerCase()+s.slice(1)):s;said[k]=1;return r};
  for(const x of xs){mark(x.id);if(x.say)pos.push(again(x.id,x.say))}
  const xhide=xs.length&&xs.some(x=>x.say);
  for(const k of talk){mark(k);if(k==="hello"||k==="explain"||k==="more")continue;
   let s=k==="name"?(h.name||"I am "+st.p.name+"."):k==="age"?(h.age||"I am "+st.p.age+"."):k==="open"?(said.open?(h.more||"That is the main problem, really."):st.open):k==="impact"?(h.impact||"It bothers me quite a bit in daily life."):ans(k);
   if(k==="thanks"&&(talk.length>1||sym.length||gen.length||xs.length))continue;if(k==="consent"&&talk.includes("intro"))s="Hello. Yes, that is fine.";if(k==="intro"&&(talk.includes("consent")||talk.includes("open")||talk.includes("name")))s=talk.includes("consent")?"":"Hello.";if(xhide&&k!=="name"&&k!=="age")continue;if(k==="else"&&!("else" in h)&&sym.length)continue;
   if(k==="open")said.open=1;if(s)pos.push(k==="open"||k==="intro"||k==="thanks"||k==="consent"?s:again(k,s))}
  if(talk.includes("more")&&!said.more){said.more=1;mark("open");pos.push(h.more||"That is the main problem, really.")}
  const ccSym=sym.filter(k=>cc.includes(k)),oth=sym.filter(k=>!cc.includes(k));
  for(const k of oth){const v=k in h?h[k]:k==="exercise"&&!/\b(better|worse|help\w*|improve\w*)\b/.test(t)?"Not much, to be honest.":k==="sexhx"&&/erect|impoten|libido|sex life/.test(t)?"No problems there.":ans(k);mark(k);if(v==null||NG[k]&&/^No(, (never|nothing|none|not at all))?\.$/.test(main(v))){if(NG[k])neg.push(NG[k]);continue}
   if(gen.length&&Array.isArray(v)&&v[1])pos.push(v[1]);else pos.push(again(k,main(v)));if(k in h)last=k}
  if(gen.length&&(!oth.length||ccSym.length)){
   const lv=last&&!ccSym.length&&h[last];
   if(Array.isArray(lv)&&!(gen.length===1&&gen[0]==="before"&&"before" in h)&&!/\b(pain|problem|this all|everything)\b/.test(t)){pos.push(lv[1]);gen.forEach(mark)}
   else for(const g of gen){mark(g);if(!(g in h)&&(g==="better"&&gen.includes("worse")||gen.some(k=>k!==g&&k in h)))continue;const v=g in h?main(h[g]):g==="duration"&&h.onset?main(h.onset):DF[g];if(v)pos.push(again(g,v));else if(NG[g])neg.push(NG[g])}
  }
  if(gen.length&&ccSym.length&&!pos.length&&!neg.length){const k=ccSym.find(k=>k in h);if(k)pos.push(again(k,main(h[k])))}
  for(const k of ccSym){mark(k);if(!gen.length&&k in h)pos.push(again(k,main(h[k])));last=null}
  if(neg.length)pos.push("No, no "+(neg.length>1?neg.slice(0,-1).join(", ")+" or "+neg[neg.length-1]:neg[0])+".");
  let as=0;out.say.push(...[...new Set(pos)].map(s=>/^As I said, /.test(s)&&as++?s[11].toUpperCase()+s.slice(12):s));
  if(!out.say.length&&!out.cards.length){
   if(talk.includes("explain")||/^(ok|okay|i see|right|alright|all right|good|great|fine|yes|no|mhm|sure)\b/.test(t)||!/\b(you|your|any|what|when|how|where|do|does|did|is|are|have|he|she)\b/.test(t)&&t.split(" ").length>4){out.say.push(talk.includes("explain")?(st.react&&!said.react?(said.react=1,st.react):"I see. What happens next?"):talk.includes("hello")?"Hello.":"Mm-hm.")}
   else if(talk.includes("hello"))out.say.push("Hello.");
   else if(!/\?/.test(raw)&&!ASK.test(t)&&t.split(" ").length>3&&/^(you|we|i|it|this|that|there|if|please|take|do not|your|the|he|she)\b/.test(t))out.say.push(st.act?"Yes, doctor.":["Okay, doctor.","All right.","I understand."][turn%3]);
   else{miss++;out.miss=miss;out.suggest=[...new Set(near3.sort((a,b)=>b.s-a.s).map(x=>x.id))].slice(0,3).map(id=>({id,text:SAY[id]}));out.say.push(["Sorry, I did not quite understand. Could you ask that differently?","I am not sure what you mean, doctor.","Sorry, could you say that in a simpler way?"][(miss-1)%3])}
  }else if(!out.say.length&&talk.includes("hello"))out.say.push("Hello.");
  if(talk.includes("hello"))mark("hello");
  if(st.cue&&!cue&&turn>=(st.cueAt||8)&&!out.miss&&!talk.includes("concerns")&&!said.concerns&&!(st.cueSkip&&hits.has(st.cueSkip))){cue=1;out.cue=st.cue;out.say.push(st.cue)}
  if(cue===1&&out.cue===undefined&&talk.includes("empathy"))mark("cue");
  log.push({q:raw,a:out});return out}
 function direct(kind,raw){const t=fix(norm(raw));let c=find(kind,t);if(kind==="ex"&&!c.length){const p=PART.find(p=>p[0].test(t));if(p){const own=p[1].filter(k=>(st.ex||{})[k]);c=(own.length?own:[p[1][0]]).flatMap(k=>find("ex"," "+NAMED[k]+" "))}}log.push({q:raw,a:{say:[],cards:c}});return c}
 return{patient,direct,hits,log}}
function cond(c,hits){return c.split("|").some(o=>o.split("&").every(k=>hits.has(k.trim())))}
function markQ(q,text){const t=fix(norm(text||""));if(t.length<40&&/\b(do not know|no idea|not sure)\b/.test(t))return 0;const t0=norm(text||""),k=q.k.filter(r=>r.test(t)||r.test(t0)).length;return Math.min(1,k/(q.need||q.k.length))}
const COMM=[["Introduces themselves with name or role","intro",1],["Checks who the patient is","name|age",1],["Asks for consent or explains the purpose","consent",1],["Starts with an open question","open",1],["Asks what the patient thinks it is","ideas",1],["Asks about worries","concerns",1],["Asks what the patient hopes for","expect",1],["Shows empathy","empathy",1],["Summarises or checks understanding","summary|check",1],["Closes well: thanks, plan or when to come back","thanks|safety",1]];
const SAY={"snore":"Do you snore?","face":"Is your face drooping?","balance":"Do you have problems with your balance?","witness":"Did anyone see what happened?","orthopnoea":"Do you need extra pillows to breathe at night?","clots":"Have you ever had a blood clot?","fatigue":"Do you feel more tired than usual?","neckswell":"Have you noticed any swelling in your neck?","tremor":"Do your hands shake?","memory":"Any problems with your memory?","halluc":"Do you ever see things that are not there?","hearing":"Any problems with your hearing?","skin":"Have you noticed any skin changes or a rash?","joints":"Do you have any joint pain?","mouth":"Do you have a sore mouth or tongue?","bellypain":"Do you have any tummy pain?","sexhx":"Are you sexually active?","sti":"Have you ever had a sexually transmitted infection?","discharge":"Have you noticed any unusual discharge?","reflux":"Do you get heartburn?","waters":"Have your waters broken?","contractions":"Do you have contractions?","appetite":"How is your appetite?","galact":"Any milky discharge from your breasts?","thirst":"Are you very thirsty?","cough":"Do you have a cough?","wheeze":"Do you wheeze?","backpain":"Do you have back pain?","exposure":"Have you ever worked with asbestos?","immobile":"Have you had a long flight or been in bed for days recently?","perianal":"Any pain or lumps around your bottom?","antibio":"Have you taken antibiotics recently?",intro:"Hello, I am Anna, a fifth-year medical student.",consent:"Is it okay if I ask you some questions?",open:"What brings you here today?",ideas:"What do you think is causing this?",concerns:"Is there anything you are worried about?",expect:"What were you hoping we could do for you today?",empathy:"I am sorry to hear that, that must be difficult.",summary:"Let me summarise what you told me.",safety:"If it gets worse, please come back or call an ambulance.",
onset:"When did it start?",timing:"Is it there all the time or does it come and go?",site:"Where exactly is it?",character:"Can you describe what it feels like?",severity:"How bad is it on a scale from one to ten?",duration:"How long does it last?",worse:"Does anything make it worse?",better:"Does anything make it better?",radiate:"Does it spread anywhere?",before:"Have you ever had this before?",fever:"Have you had a fever?",sweats:"Do you sweat at night?",weight:"Have you lost any weight?",
smoke:"Do you smoke?",meds:"Are you taking any medication?",family:"Are there any illnesses in your family?",pmh:"Do you have any other medical conditions?",allergy:"Do you have any allergies?",surgery:"Have you ever had an operation?",alcohol:"How much alcohol do you drink?",job:"What do you do for a living?",haemo:"Have you ever coughed up blood?",hoarse:"Has your voice changed?",lmp:"When was your last period?",cycle:"Are your periods regular?",vagbleed:"Have you had any vaginal bleeding?",fm:"Have you felt the baby moving?",gest:"How many weeks pregnant are you?",
vision:"Any problems with your vision?",aura:"Do you notice any warning signs before the headache?",thunder:"How quickly did it reach its peak?",tongue:"Did you bite your tongue?",incontinence:"Did you wet yourself?",postictal:"Were you confused afterwards?",jaw:"Does your jaw hurt when you chew?",scalp:"Does it hurt when you comb your hair?",girdle:"Are your shoulders or hips stiff in the morning?",fluctuate:"Is it worse at the end of the day?",anticoag:"Do you take any blood thinners?",bleedrisk:"Any recent bleeding or surgery?",shoulder:"Do you have any shoulder pain?",contraception:"Do you use any contraception?",pcb:"Do you have pain or bleeding after sex?",bowel:"How are your bowels?",bloodstool:"Have you noticed any blood in your stool?",stiff:"How long does the stiffness last in the morning?",exercise:"Does it get better with exercise?",cauda:"Any numbness around your bottom or problems controlling your bladder?",cold:"Do you feel the cold more than others?",wish:"Are you planning to have children?",antenatal:"Have there been any problems in this pregnancy so far?",obshx:"Have you been pregnant before?",slow:"Do you have trouble with buttons or handwriting?",smell:"Has your sense of smell changed?",rbd:"Do you act out your dreams?",diplopia:"Do you see double?",eyelid:"Do your eyelids droop?",swallow:"Any difficulty swallowing?",eyepain:"Does it hurt when you move your eye?",numb:"Any numbness or tingling?",urine:"Any problems passing urine?",dizzy:"Did you feel dizzy?",faint:"Did you faint?",sputum:"Do you bring up any phlegm?",breath:"Are you short of breath?",chestpain:"Any chest pain?",hair:"Have you noticed any extra hair growth?",meno:"When did you go through the menopause?",hrt:"Have you ever taken hormones or tamoxifen?",ruq:"Any pain under your ribs?",legswell:"Have your hands or face been swollen?",impact:"How does this affect your daily life?",mood:"How is your mood?",sleep:"How is your sleep?",driving:"Do you drive?",heavy:"How heavy is the bleeding?",dysmen:"Do you have painful periods?",preg:"Could you be pregnant?",weak:"Any weakness in your arms or legs?",palpit:"Do you feel your heart racing?",speech:"Did you have trouble speaking?",travel:"Have you travelled abroad recently?",contact:"Has anyone around you been ill?",rhesus:"Do you know your blood group?",smear:"When was your last smear test?",injury:"Did you hit your head?",seizure:"Did he have a seizure?",headache:"Do you have a headache?",nausea:"Any nausea or vomiting?",photophobia:"Does bright light bother you?",neck:"Is your neck stiff?",home:"Who do you live with?",diet:"What do you usually eat?",drugs:"Do you use any recreational drugs?",name:"Can I check your full name?",age:"And how old are you?",thanks:"Thank you very much, goodbye."};
const api={model,guess,words,SAY,create,cond,markQ,COMM,norm,fix,intents,EX,TS,ORDER};
if(typeof module!=="undefined")module.exports=api;else root.OSCE=api;
})(typeof window!=="undefined"?window:globalThis);
