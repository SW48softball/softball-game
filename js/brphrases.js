/* brall 2026-12-19 (DW): "I don't want to hear the computer voice announcer unless he is saying someone's username. Every other word should be Brodie."
   Shared by the game and the lobby: Brodie phrase clips and a splitter that turns any line into Brodie clips plus the words he has no clip
   for (usernames), which the caller says in the computer voice in their turn.
   window.__brSplit(text, has, extra) -> [{k:clipKey, t:text} | {t:text}]
     has(key)  : true if that clip exists
     extra     : optional array of [matchText, key] tried as well (whole sentences the caller knows) */
(function(){
  /* [what the line says, clip] (the clip may say it slightly differently, e.g. "first base" for "1st base") */
  var PH=[
    ["you're hitting as","ph_youre_hitting_as"],["and","ph_and"],["against","against"],
    ["You get two warm-up swings before we start pitching.","ph_warmups"],
    ["beat","ph_beat"],["points to","ph_points_to"],["point to","ph_point_to"],
    ["Still tied,","ph_still_tied"],["in the hit-off,","ho_in_the"],["you're up against","ho_up_against"],["This is a hit-off, three swings each.","ho_this_3"],["This is a hit-off, five pitches each.","ho_this_5"],["This is another hit-off, one swing each.","ho_this_1"],["Another hit-off, one swing each.","ho_another"],   /* honames 2026-12-23 */
    ["points each.","ph_points_each"],["point each.","ph_point_each"],
    ["The longest home run breaks the tie.","ph_longest_breaks"],["you lost the tie on the longest home run.","ph_lost_tie_longest"],["you lost the tie.","ph_lost_tie"],["Yours went","ph_yours_went"],["wins with the longest home run,","ph_wins_longest"],
    ["The longest home runs are tied too, so","ph_longest_tied"],["moves on as the higher seed.","ph_higher_seed"],
    ["The wind is blowing","ph_wind_blowing"],["miles per hour","ph_mph"],
    ["out to center.","ph_w_out_to_center"],["out to right center.","ph_w_out_to_right_center"],["out to left center.","ph_w_out_to_left_center"],
    ["out to right.","ph_w_out_to_right"],["out to left.","ph_w_out_to_left"],
    ["across from left to right.","ph_w_across_from_left_to_right"],["across from right to left.","ph_w_across_from_right_to_left"],
    ["in from left, toward the 1st base dugout.","ph_w_in_from_left_toward_the_first_base_dugout"],["in from right, toward the 3rd base dugout.","ph_w_in_from_right_toward_the_third_base_dugout"],
    ["in from left.","ph_w_in_from_left"],["in from right.","ph_w_in_from_right"],["in from left center.","ph_w_in_from_left_center"],
    ["in from right center.","ph_w_in_from_right_center"],["in from center.","ph_w_in_from_center"],
    /* tsmash 2026-12-19: Target Smash calls */
    ["Down goes the monster truck!","tg_truck"],["Down goes the shark!","tg_shark"],["Down goes the airplane!","tg_plane"],["Down goes the T-rex!","tg_trex"],["Down goes the robot!","tg_robot"],["Down goes the kraken!","tg_kraken"],["Down goes the six seven sign!","tg_67"],["Down goes the yeti!","tg_yeti"],["Down goes the volcano!","tg_volcano"],["Down goes the slime monster!","tg_slime"],["Down goes the ninja!","tg_ninja"],["Down goes the zombie!","tg_zombie"],["Down goes the game controller!","tg_controller"],["Down goes the pizza!","tg_pizza"],["Down goes the rocket!","tg_rocket"],["Down goes the UFO!","tg_ufo"],["Down goes the dragon!","tg_dragon"],["Down goes the golden bullseye!","tg_gold"],["Down goes the 10 point target!","tg_b10"],["Down goes the 25 point target!","tg_b25"],["Down goes the 50 point target!","tg_b50"],["Down goes the 100 point target!","tg_b100"],["10 points!","tgp_10"],["25 points!","tgp_25"],["50 points!","tgp_50"],["67 points!","tgp_67"],["75 points!","tgp_75"],["100 points!","tgp_100"],["150 points!","tgp_150"],["200 points!","tgp_200"],["250 points!","tgp_250"],["The mystery box!","tg_box"],["Home run, but no target.","tg_none"],["All the targets are down! Plus one hundred!","tg_clear"],["Here comes a new set of targets!","tg_newset"],
    /* brall2 2026-12-20 (DW: "I still hear the computer announcer saying things like it hit a tree"): everything a home run can hit, and "He cleared ..." */
    ["He cleared the Green Monster!", "g_he_cleared_the_green_monster"],["He cleared the roof!", "g_he_cleared_the_roof"],["He cleared the bleachers!", "g_he_cleared_the_bleachers"],["He cleared the Phillips 66 scoreboard!", "g_he_cleared_the_phillips_66_scoreboard"],["He cleared the center field wall!", "g_he_cleared_the_center_field_wall"],["He cleared the Houston Bank & Trust scoreboard!", "g_he_cleared_the_houston_bank_trust_scoreboard"],["He cleared the street!", "g_he_cleared_the_street"],["Off a building!", "off_c_a_building"],["Off the flag pole!", "off_c_the_flag_pole"],["Off the Chesterfield sign!", "off_c_the_chesterfield_sign"],["Off a net pole!", "off_c_a_net_pole"],["Off the scoreboard pole!", "off_c_the_scoreboard_pole"],["Off the river!", "off_c_the_river"],["Off a tree!", "off_c_a_tree"],["Off a light pole!", "off_c_a_light_pole"],["Off the water tower!", "off_c_the_water_tower"],["Off the warehouse!", "off_c_the_warehouse"],["Off the suite windows!", "off_c_the_suite_windows"],["Off the streetcar!", "off_c_the_streetcar"],["Off the sign!", "off_c_the_sign"],["Off the sign pole!", "off_c_the_sign_pole"],["Off the right field seats!", "off_c_the_right_field_seats"],["Off the hotel windows!", "off_c_the_hotel_windows"],["Off the center field wall!", "off_c_the_center_field_wall"],["Off the Shore OL sign!", "off_c_the_shore_ol_sign"],["Off the Resmondo sign!", "off_c_the_resmondo_sign"],["Off the Phillips 66 scoreboard!", "off_c_the_phillips_66_scoreboard"],["Off the Juno sign!", "off_c_the_juno_sign"],["Off the Houston Bank & Trust scoreboard!", "off_c_the_houston_bank_trust_scoreboard"],["Off the Gunther sign!", "off_c_the_gunther_sign"],["Off the Creator Team sign!", "off_c_the_creator_team_sign"],["Off the Cities Service sign!", "off_c_the_cities_service_sign"],["Off the Calso sign!", "off_c_the_calso_sign"],["Off the Buck Printing sign!", "off_c_the_buck_printing_sign"],["Off a telephone pole!", "off_c_a_telephone_pole"],["Off a house!", "off_c_a_house"],["Off the Softball Center sign!", "off_c_the_softball_center_sign"],["Off the Slowpitch 27 sign!", "off_c_the_slowpitch_27_sign"],["Off the SW48 sign!", "off_c_the_sw48_sign"],["Off the Dan Smith sign!", "off_c_the_dan_smith_sign"],["Off the DW Slowpitch sign!", "off_c_the_dw_slowpitch_sign"],["Off the Home Run Derby sign!", "off_c_the_home_run_derby_sign"],["Off the Green Monster!", "off_c_the_green_monster"],["Off the Outfield District!", "off_c_the_outfield_district"],["Off the hotel roof!", "off_c_the_hotel_roof"],["Off the roof!", "off_c_the_roof"],["Off the second deck!", "off_c_the_second_deck"],["Off the suites!", "off_c_the_suites"],["Off the concourse!", "off_c_the_concourse"],["Off the seats!", "off_c_the_seats"],["Off the bleachers!", "off_c_the_bleachers"],["Off the back wall!", "off_c_the_back_wall"],["Off the bullpen!", "off_c_the_bullpen"],["Off a window!", "off_c_a_window"],["Off the upper deck!", "off_c_the_upper_deck"],["Projected","proj_c"],
    /* everyword 2026-12-23 (DW: "I still hear the computer announcer on lots of words"): bracket results, places, long scores, new obstacles, umpire and manager. "a+b" = two clips */
    ["has", "ew_has"], ["points", "ew_points"], ["points.", "ew_points"], ["point", "ew_point"],
    ["point.", "ew_point"], ["home runs", "ew_home_runs"], ["home run", "ew_home_run"], ["feet", "ew_feet"],
    ["wins", "ew_wins"], ["and moves on", "ew_moves_on"], ["and moves on in the winners bracket", "ew_moves_on_wb"], ["wins in the tiebreaker", "ew_wins_tb"],
    ["wins the derby", "ew_wins_derby"], ["wins the derby in the tiebreaker", "ew_wins_derby_tb"], ["is the runner-up", "ew_runner_up"], ["drops to the losers bracket", "ew_drops_lb"],
    ["drops to play for", "ew_drops_for"], ["is done", "ew_is_done"], ["takes", "ew_takes"], ["place", "ew_place"],
    ["place in the tiebreaker", "ew_place_tb"], ["place game", "ew_place_game"], ["for", "ew_for"], ["are tied at", "ew_tied_at"],
    ["Game", "ew_game"], ["Round", "ew_round"], ["Round of", "ew_round_of"], ["Team", "ew_team"],
    ["matchups", "ew_matchups"], ["Championship", "ew_championship"], ["Winners bracket", "ew_wb"], ["Sudden death", "ew_sudden"],
    ["Compass bracket", "ew_compass"], ["The top", "ew_the_top"], ["make the finals", "ew_make_finals"], ["make round", "ew_make_round"],
    ["make round two", "ew_make_round+ew_two"], ["wins the team Home Run Derby", "ew_team_wins"], ["Top of the", "ew_top_of"], ["Bottom of the", "ew_bottom_of"],
    ["Count is", "ew_count_is"], ["Too high", "ew_too_high"], ["Too low", "ew_too_low"], ["and on to first for the double play", "ew_dp_first"],
    ["and first for the double play", "ew_dp_first2"], ["Last pitch", "ew_last_pitch"], ["Give me three", "ew_give_me_three"], ["your opponent", "ew_your_opponent"],
    ["He cleared the clock", "ew_cleared_clock"], ["he", "ew_he"], ["Off a light tower!", "off_c_a_light_tower"], ["Off the clubhouse tower!", "off_c_the_clubhouse_tower"],
    ["Off the barn!", "off_c_the_barn"], ["Off the Maimonides Park sign!", "off_c_the_maimonides_park_sign"], ["Off the roller coaster!", "off_c_the_roller_coaster"], ["Off the Brooklyn sign!", "off_c_the_brooklyn_sign"],
    ["Off a palm tree!", "off_c_a_palm_tree"], ["Off the building!", "off_c_the_building"], ["Off the Tokyo Dome sign!", "off_c_the_tokyo_dome_sign"], ["Off the big screen!", "off_c_the_big_screen"],
    ["Off a ride tower!", "off_c_a_ride_tower"], ["Off the parachute tower!", "off_c_the_parachute_tower"], ["Off the mural building!", "off_c_the_mural_building"], ["Off the pavilion roof!", "off_c_the_pavilion_roof"],
    ["Off the facade!", "off_c_the_facade"], ["Off the stand!", "off_c_the_stand"], ["Off the boards!", "off_c_the_boards"], ["The Home Run Derby Champion is", "ew_champ_is"],
    ["beats the great Mike Macenko", "ew_beats_mac"], ["Now up,", "ew_now_up"], ["The Macenko Challenge!", "mac_intro"], ["takes on Mike Macenko of the 1990 Steele's.", "mac_takes"],
    ["Tiebreaker!", "tb_one"], ["Tiebreakers, head to head!", "tb_h2h"], ["Three swings each.", "tb_three"], ["Finals", "rnd_finals"],
    ["Semifinals", "rnd_semifinals"], ["Quarterfinals", "rnd_quarterfinals"], ["Round of 16", "rnd_round_of_16"], ["Round of 32", "rnd_round_of_32"],
    ["Round of 64", "rnd_round_of_64"], ["Round 2", "rnd_round_2"], ["Round 3", "rnd_round_3"], ["Round 4", "rnd_round_4"],
    ["to", "c_to"], ["Testing, testing. Good evening, everybody.", "testing"], ["The top hitter makes round two.", "adv2_1"], ["The top hitter makes the finals.", "advf_1"], ["each.", "ew_each"], ["Winners bracket Final", "ew_championship"]
  ];
  window.__BR_PH=PH;
  window.__BR_PH_KEYS=[].concat.apply([],PH.map(function(x){ return x[1].split('+'); }));
  /* everyword 2026-12-23: clips the splitter puts together itself (numbers over 60, places) and names recorded with them */
  window.__BR_X_KEYS=["num_70", "num_80", "num_90", "ew_hundred", "ew_thousand", "ord_1", "ord_2", "ord_3", "ord_4", "ord_5", "ord_6", "ord_7", "ord_8", "ord_9", "ord_10", "ord_11", "ord_12", "ord_13", "ord_14", "ord_15", "ord_16", "ord_17", "ord_18", "ord_19", "ord_20", "ord_30", "ord_40", "ord_50", "ord_60", "off_x_a_light_tower", "off_x_the_clubhouse_tower", "off_x_the_barn", "off_x_the_maimonides_park_sign", "off_x_the_roller_coaster", "off_x_the_brooklyn_sign", "off_x_a_palm_tree", "off_x_the_building", "off_x_the_tokyo_dome_sign", "off_x_the_big_screen", "off_x_a_ride_tower", "off_x_the_parachute_tower", "off_x_the_mural_building", "off_x_the_pavilion_roof", "off_x_the_facade", "off_x_the_stand", "off_x_the_boards", "name_billy_pearson", "up_billy_pearson", "champ_billy_pearson", "name_marcus_celestine", "up_marcus_celestine", "champ_marcus_celestine", "has_celestine", "nm_big_chef", "up_big_chef", "nm_wild_bill", "up_wild_bill", "macbeat_billy_pearson", "macbeat_marcus_celestine", "name_chris_seise", "up_chris_seise", "champ_chris_seise", "has_seise", "macbeat_chris_seise", "nm_seise", "name_orlando_castillo", "up_orlando_castillo", "champ_orlando_castillo", "macbeat_orlando_castillo", "has_castillo", "nm_castillo", "name_zachary_sterry", "up_zachary_sterry", "champ_zachary_sterry", "macbeat_zachary_sterry", "has_sterry", "nm_sterry", "nm_zachary", "name_jason_martel", "up_jason_martel", "champ_jason_martel", "has_martel", "macbeat_jason_martel", "nm_martel", "name_adam_ussery", "up_adam_ussery", "champ_adam_ussery", "has_ussery", "macbeat_adam_ussery", "nm_ussery", "nm_adam", "name_david_yoder", "up_david_yoder", "champ_david_yoder", "macbeat_david_yoder", "nm_david", "nm_davy", "up_davy", "name_orlando_olivera", "up_orlando_olivera", "champ_orlando_olivera", "has_olivera", "macbeat_orlando_olivera", "nm_olivera", "nm_orlando", "nm_o", "up_o", "macbeat_brett_helmer", "macbeat_sarah_davis", "macbeat_anthony_sebastian_acevedo", "macbeat_andrew_collins", "macbeat_josh_riley", "nm_brett", "nm_helmer", "nm_sarah", "nm_davis", "nm_billy", "nm_marcus", "nm_celestine", "nm_acevedo", "nm_andrew", "nm_riley"];
  var slug=function(s){ return String(s).toLowerCase().replace(/[^a-z0-9]+/g,'_').replace(/^_|_$/g,''); };
  var norm=function(s){ return String(s).toLowerCase().replace(/[’]/g,"'").replace(/[^a-z0-9' ]+/g,' ').replace(/\s+/g,' ').trim(); };
  var IDX=null, MAXN=1, XC=null, XI=null;
  function index(extra){ var m={}; PH.concat(extra||[]).forEach(function(x){ var n=norm(x[0]); if(!n) return; if(!m[n]) m[n]=x[1]; MAXN=Math.max(MAXN,n.split(' ').length); }); return m; }
  /* any whole number: 0-60 are single clips, the rest is put together (1475 = one thousand four hundred seventy five) */
  function numKeys(n){ if(n<=60) return ['num_'+n]; var o=[]; if(n>=1000){ o=numKeys(Math.floor(n/1000)).concat('ew_thousand'); n%=1000; } if(n>=100){ o.push('num_'+Math.floor(n/100),'ew_hundred'); n%=100; }
    if(n>60){ o.push('num_'+Math.floor(n/10)*10); n%=10; } if(n) o.push('num_'+n); return o; }
  function ordKeys(n){ if(n<=20) return ['ord_'+n]; if(n<70) return n%10?['num_'+(n-n%10),'ord_'+n%10]:['ord_'+n]; return null; }
  /* usernames in the lobby's lines are kept whole, so "Home Run King" or "Drew Smith" is never cut into Brodie words */
  var UL=[/^(.+?), you're hitting as [^,]+?(?:, against (.+) and [^,]+?|, against (.+?))?\.(?= You get| This is|$)/, /^(.+?), you're up against (?:(.+) and [^,]+?|(.+?))\.(?= This is|$)/, /^In the hit-off, (.+) and [^,]+? against (.+) and [^,]+?\.$/, /^(.+) and [^,]+? beat (.+) and [^,]+? in the hit-off, \d+ points? to \d+\.$/, /^(.+?) beat (.+?), \d+ points? to \d+\.$/, /^(.+?), you lost the tie/, /(?:^|\. )([^.]+(?:\.[^ .][^.]*)*) wins with the longest home run/, /are tied too, so (.+?) moves on as the higher seed/];
  function markUsers(t,users,known){ UL.forEach(function(re){ var m=re.exec(t); if(!m) return; for(var g=m.length-1;g>=1;g--){ var n=m[g]; if(!n || n.indexOf('\u0001')>=0 || known(n)) continue;
      var at=m[0].lastIndexOf(n)+m.index; if(g===1) at=m[0].indexOf(n)+m.index; users.push(n.trim()); t=t.slice(0,at)+'\u0001'+(users.length-1)+t.slice(at+n.length); } }); return t; }
  window.__brSplit=function(text, has, extra){ var out=[], buf='';
    var ix=extra?(XC===extra?XI:(XI=index(extra),XC=extra,XI)):(IDX||(IDX=index()));
    var users=[]; text=markUsers(String(text||''),users,function(n){ var k=ix[norm(n)]; return !!(k && k.split('+').every(has)) || has('name_'+slug(n)); });
    var w=text.split(/(\s+)/), toks=[]; for(var i=0;i<w.length;i++){ if(w[i].trim()) toks.push({raw:w[i], sp:(w[i+1]&&!w[i+1].trim())?w[i+1]:''}); }
    var flush=function(){ if(buf.replace(/[\s.,!?;:'"-]+/g,'')) out.push({t:buf.trim()}); buf=''; };
    var all=function(ks){ return ks && ks.length && ks.every(has); }, span=function(i,n){ return toks.slice(i,i+n).map(function(t){ return t.raw; }).join(' '); };
    var i=0; while(i<toks.length){ var hit=null, n, s, k;   /* hit.k = list of clips */
      if((s=/\u0001(\d+)/.exec(toks[i].raw))){ flush(); out.push({t:users[+s[1]], user:1}); i++; continue; }
      for(n=Math.min(Math.max(MAXN,4),toks.length-i); n>=1 && !hit; n--){ s=span(i,n); k=ix[norm(s)]; if(k && all(k=k.split('+'))) hit={k:k,t:s,n:n};   /* longest first: "Bubba Mack" before the nickname "Bubba" */
          else if(n<=4){ var core=s.replace(/^[^A-Za-z0-9]+|[^A-Za-z0-9]+$/g,''); k='name_'+slug(core); if(core && has(k)) hit={k:[k],t:s,n:n}; } }
      if(!hit && i+1<toks.length && /^has$/i.test(toks[i+1].raw) && has('has_'+slug(toks[i].raw))) hit={k:['has_'+slug(toks[i].raw)],t:span(i,2),n:2};
      if(!hit && /^off$/i.test(toks[i].raw)) for(n=2; n<=8 && i+n<=toks.length; n++) if(/!$/.test(toks[i+n-1].raw)){ s=span(i,n); var o=slug(s.replace(/^off /i,'')); k=has('off_c_'+o)?'off_c_'+o:has('bonus_c_off_'+o)?'bonus_c_off_'+o:null; if(k) hit={k:[k],t:s,n:n}; break; }   /* a new obstacle needs only its off_c_ clip */
      if(!hit){ var r=toks[i].raw, mm=/^(\d{1,6})([.,!?:]*)$/.exec(r), od=/^(\d{1,2})(?:st|nd|rd|th)[.,!?:]*$/i.exec(r), nx=toks[i+1]&&toks[i+1].raw;
        var fk=mm&&('ft_c_'+(+mm[1]>600?'over600':+mm[1]));   /* over490 2026-12-21 */
        if(mm && nx && /^feet[.!]?$/i.test(nx) && has(fk)) hit={k:[fk],t:r+' '+nx,n:2};
        else if(mm && nx && /^points?[.!]$/i.test(nx) && has('pts_'+(+mm[1]))) hit={k:['pts_'+(+mm[1])],t:r+' '+nx,n:2};
        else if(mm && all(k=numKeys(+mm[1]))) hit={k:k,t:r,n:1};
        else if(od && all(k=ordKeys(+od[1]))) hit={k:k,t:r,n:1}; }
      if(hit){ flush(); hit.k.forEach(function(k,j){ out.push({k:k,t:j?'':hit.t}); }); i+=hit.n; }
      else { buf+=toks[i].raw+' '; i++; } }
    flush(); return out; };
})();
