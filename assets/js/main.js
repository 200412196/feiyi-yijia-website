/* 非遗一家 · 官网交互
   纯原生 JavaScript，无第三方依赖。
   包含：移动端导航、滚动显现、产品筛选、服务详情弹窗、联系表单邮件草稿。 */
(() => {
  "use strict";

  const root = document.documentElement;
  const $ = (selector, context = document) => context.querySelector(selector);
  const $$ = (selector, context = document) => Array.from(context.querySelectorAll(selector));
  const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  /* ---------------------------------------------------------------------
     1. Header, mobile navigation, back-to-top
     --------------------------------------------------------------------- */
  const header = $("#site-header");
  const toTop = $(".to-top");

  const onScroll = () => {
    if (header) header.classList.toggle("is-scrolled", window.scrollY > 12);
    if (toTop) toTop.classList.toggle("is-visible", window.scrollY > 720);
  };
  window.addEventListener("scroll", onScroll, { passive: true });
  onScroll();

  if (toTop) {
    toTop.addEventListener("click", () => {
      window.scrollTo({ top: 0, behavior: reduceMotion ? "auto" : "smooth" });
    });
  }

  const menuToggle = $(".menu-toggle");
  const mobileNav = $("#mobile-nav");
  let lastFocused = null;

  const setNav = (open, restoreFocus = true) => {
    if (!menuToggle || !mobileNav) return;
    root.classList.toggle("nav-open", open);
    menuToggle.setAttribute("aria-expanded", String(open));
    menuToggle.setAttribute("aria-label", open ? "关闭导航菜单" : "打开导航菜单");
    mobileNav.setAttribute("aria-hidden", String(!open));
    if (open) {
      lastFocused = document.activeElement;
      const firstLink = $("a", mobileNav);
      if (firstLink) window.setTimeout(() => firstLink.focus({ preventScroll: true }), 180);
    } else if (restoreFocus && lastFocused instanceof HTMLElement) {
      lastFocused.focus({ preventScroll: true });
    }
  };

  if (menuToggle && mobileNav) {
    menuToggle.addEventListener("click", () => setNav(!root.classList.contains("nav-open")));
    $$("[data-nav-close]", mobileNav.parentElement || document).forEach((el) => {
      el.addEventListener("click", () => setNav(false));
    });
    const backdrop = $(".nav-backdrop");
    if (backdrop) backdrop.addEventListener("click", () => setNav(false));
    $$("a", mobileNav).forEach((link) => {
      link.addEventListener("click", () => setNav(false, false));
    });
    document.addEventListener("keydown", (event) => {
      if (event.key === "Escape" && root.classList.contains("nav-open")) {
        setNav(false);
      }
    });
    window.addEventListener("resize", () => {
      if (window.innerWidth > 960 && root.classList.contains("nav-open")) {
        setNav(false, false);
      }
    });
  }

  /* ---------------------------------------------------------------------
     2. Gentle reveal-on-scroll
     Content is visible by default if JavaScript is unavailable.
     --------------------------------------------------------------------- */
  const revealItems = $$("[data-reveal]");
  if (revealItems.length) {
    if (reduceMotion || !("IntersectionObserver" in window)) {
      revealItems.forEach((el) => el.classList.add("is-visible"));
    } else {
      const revealObserver = new IntersectionObserver(
        (entries, observer) => {
          entries.forEach((entry) => {
            if (!entry.isIntersecting) return;
            entry.target.classList.add("is-visible");
            observer.unobserve(entry.target);
          });
        },
        { threshold: 0.07, rootMargin: "0px 0px -6% 0px" }
      );
      revealItems.forEach((el) => revealObserver.observe(el));
    }
  }

  /* ---------------------------------------------------------------------
     3. Shared clipboard helper
     --------------------------------------------------------------------- */
  const copyText = async (text) => {
    try {
      if (navigator.clipboard && window.isSecureContext) {
        await navigator.clipboard.writeText(text);
        return true;
      }
    } catch (_) {
      /* fall through to legacy path */
    }
    try {
      const helper = document.createElement("textarea");
      helper.value = text;
      helper.setAttribute("readonly", "");
      helper.style.position = "fixed";
      helper.style.top = "0";
      helper.style.left = "-9999px";
      helper.style.opacity = "0";
      document.body.appendChild(helper);
      helper.focus();
      helper.select();
      const ok = document.execCommand("copy");
      helper.remove();
      return ok;
    } catch (_) {
      return false;
    }
  };

  /* ---------------------------------------------------------------------
     4. Products: filter + detail dialog
     --------------------------------------------------------------------- */
  const services = {
    forum: {
      title: "非遗精品展 & 非遗高峰论坛",
      tag: "01 · 展演与论坛 / 文化交流",
      image: "assets/images/service-exhibition.jpg",
      imageAlt: "嘉宾在非遗论见现场手持话筒分享",
      lead: "以展陈呈现非遗之美，以论见汇聚保护共识。自2018年启幕，精品展与高峰论坛已成为研究所连接传承人、专家学者、企业与青年的重要窗口。",
      photos: [
        { src: "assets/images/forum-group.jpg", alt: "第六届非遗（春季）论见暨古琴艺术非遗专业委员会成立仪式现场合影", caption: "第六届非遗（春季）论见 · 古琴艺术非遗专业委员会成立仪式" },
        { src: "assets/images/gallery-forum-audience.jpg", alt: "非遗论见现场，嘉宾与青年学子坐在台下专注聆听", caption: "非遗论见 · 现场聆听" },
        { src: "assets/images/forum-speakers.jpg", alt: "四位嘉宾在非遗论见现场先后分享观点", caption: "非遗论见 · 嘉宾分享" }
      ],
      facts: [
        "自2018年12月首届非遗精品展启幕，至2025年2月已累计举办八届精品展、七届非遗论见。",
        "2019年12月，第二届非遗精品展暨首届非遗高峰论坛举行，现场为第二批“非遗导师”授牌。",
        "2024年5月8日，第六届非遗（春季）论见走进东莞清溪百子书院，以“非遗保护如何助力‘百千万工程’”为主题，并举行古琴艺术非遗专业委员会成立仪式。",
        "2024年11月，恩平茶坑石雕专题展暨冬季非遗论见举行，省级非遗代表性传承人林志明携百余件作品亮相，论见主题为“打通非遗保护最后一公里”。",
        "2025年11月，秋季东莞客厅论见聚焦“9+2”湾区非遗保护新路径，让文创、传播、传承与系统性保护在同一现场对话。",
        "从校园到古村、从展馆到文化空间，展览与论见把不同场景中的人连接起来。"
      ],
      tags: ["展览策划与执行", "论坛与对话活动", "传承人展示与交流", "院校、社区、品牌合作"],
      metrics: [
        { value: "8 届", label: "非遗精品展（截至2025.02）" },
        { value: "7 届", label: "非遗论见（截至2025.02）" }
      ]
    },
    teaching: {
      title: "非遗进校园、社区与企业",
      tag: "02 · 传习与教育 / 教育传习",
      image: "assets/images/service-teaching.jpg",
      imageAlt: "非遗传习班上，学员围坐长桌动手制作麦秆画",
      lead: "把非遗课堂搬到真实的生活场景里。我们邀请非遗导师走进校园、社区与企业，通过讲座、研学、传习班和体验活动，让参与者从旁观者变成动手者。",
      photos: [
        { src: "assets/images/classroom.jpg", alt: "非遗导师在传习课堂上与学员围坐长桌交流", caption: "非遗导师在传习课堂上与学员交流" },
        { src: "assets/images/about-craft.jpg", alt: "非遗传习班上，学员围坐长桌制作麦秆画", caption: "非遗传承班 · 麦秆画制作技艺学习" },
        { src: "assets/images/gallery-thread-visit.jpg", alt: "调研团队在展陈空间里，站在传统服饰与刺绣作品前合影", caption: "非遗研学 · 走进刺绣与服饰展陈" }
      ],
      facts: [
        "截至2025年2月，已开展非遗进校园、进社区百余场，聘请非遗导师119位，建立27个非遗传习基地。",
        "非遗传承班已办六届，培养六十多名学员；2020年11月，麦秆画传习班学员在第二届“黄炎培杯”中华职业教育非遗创新大赛中获一等奖一个、二等奖一个、三等奖两个。",
        "校内传习内容涵盖树叶吹奏、麦秆画制作技艺、埙吹奏等，由非遗导师定期带领学员学习与创作。",
        "“非遗讲座”把杨氏旗袍制作技艺、树叶花瓣吹奏、传统乐器与女书等主题带进校园，让学生在服饰、音乐与文字中感受非遗之美。",
        "2025年4月，“大学生成长成才计划”项目启动暨手作工坊开课，为热爱传统手工艺的大学生搭建学习、交流与创作的平台。",
        "传习基地覆盖麦秆画、树叶吹奏、潮州工夫茶、古琴、玉雕金银错、古筝、琵琶与宋代点茶等方向，让不同门类都有固定的学习场所。"
      ],
      tags: ["校园非遗课程", "社区文化体验", "企业团建与共建", "传习基地共建"],
      metrics: [
        { value: "100+ 场", label: "非遗进校园、进社区（截至2025.02）" },
        { value: "27 个", label: "非遗传习基地（截至2025.02）" }
      ]
    },
    research: {
      title: "非遗田野调查与交流",
      tag: "03 · 田野调查 / 文化交流",
      image: "assets/images/service-research.jpg",
      imageAlt: "调研团队在莞辰茶院门前合影",
      lead: "非遗的根脉在田野，也在日常。我们持续走进传承现场，与手艺人、茶人、研究者面对面，把看见的技艺、听见的故事记录下来，带回课堂、展陈与创作。",
      photos: [
        { src: "assets/images/hero-master.jpg", alt: "茶文化博物馆里，茶人展示冲泡技艺，参观者用手机记录", caption: "2025 田野调查 · 上谷茶文化博物馆" },
        { src: "assets/images/field-bamboo-master.jpg", alt: "瑞金传统竹编传承人手持刻刀，伏案雕刻竹制动物", caption: "2023 田野调查 · 瑞金传统竹编" },
        { src: "assets/images/field-stone-art.jpg", alt: "恩平茶坑石雕作品局部，精细雕刻的亭台、器物与人物", caption: "2024 田野调查 · 恩平茶坑石雕" }
      ],
      facts: [
        "截至2025年2月，研究所累计开展非遗项目调研四十八次，并连续多年组织年度田野调查。",
        "2023年7月，团队走进江西赣州瑞金、于都等地，拜访瑞墨制作、客家竹雕、于都唢呐公婆吹、瑞金传统竹编等技艺传承人，也记录于都草鞋与茶篮灯。",
        "2024年，田野调查走进广东恩平，拜访茶坑石雕刻技艺代表性传承人林志明、江门市级传承人郑丽莲，了解片雕、镂雕、浮雕与磨刻等技法。",
        "2025年，团队走访鲁盘筋骨调理技术、班章宗师、上谷茶文化博物馆、莞辰茶院与陆河油柑园，把传统医药、茶文化、地域风物放进同一份观察笔记。",
        "调研不是走马观花：团队走进车间、展厅、作坊与果园，通过现场演示、口述访谈与直播记录，理解技艺背后的工序、审美与生活。",
        "调研也服务于“非遗+新媒体”实践：学生带着镜头走进田野，用影像和新的传播方式讲述传统技艺。"
      ],
      tags: ["田野调查与记录", "口述史与资料整理", "非遗+新媒体传播", "跨机构交流合作"],
      metrics: [
        { value: "48 次", label: "非遗项目调研（截至2025.02）" },
        { value: "3 年", label: "画册连续记录的田野调查（2023—2025）" }
      ]
    },
    creative: {
      title: "非遗文创与原创演艺",
      tag: "04 · 文创与演艺 / 创新转化",
      image: "assets/images/service-creative.jpg",
      imageAlt: "《风从何处来Ⅰ》专辑封面",
      lead: "让非遗从资料里走出来，成为可以聆听、观看与收藏的作品。研究所集聚创作力量，在诗经音乐、原创歌舞剧、非遗读本与国漫短视频等方向持续探索。",
      photos: [
        { src: "assets/images/creative-guoman.jpg", alt: "《诗经》305首国漫短视频的画面矩阵，古风人物与诗句交相辉映", caption: "诗经305 · 国漫短视频记录" },
        { src: "assets/images/creative-embroidery.jpg", alt: "红底刺绣上的双马纹样", caption: "非遗研学记录的刺绣纹样" },
        { src: "assets/images/gallery-painted-shoes.jpg", alt: "非遗研学中记录的彩绘鞋履，鞋面绘有传统人物纹样", caption: "非遗研学记录的彩绘鞋履" }
      ],
      facts: [
        "原创诗经音乐专辑《风从何处来Ⅰ》由蒋波所长作曲、演唱，太平洋影音有限公司出版，从305首原创诗经音乐作品中精选12首。",
        "《诗经305首歌曲集》由蒋波著、中国科学文化音像出版社出版。2013年至2017年，他历时三年八个月完成《诗经》305首全本音乐创作。",
        "联合深圳宝安福之涌文艺社创作原创音乐歌舞剧《文明城文明歌》。截至2025年2月，已创作非遗类诗词、歌曲千余首。",
        "2025年起，蒋波教授开始把诗经音乐与国漫结合，陆续发布视频；人民视频等平台发布了相关作品。",
        "画册还收录了待发行的原创音乐专辑《茶香》，以及非遗读本、论文与作品集等成果，创作方向从音乐延伸到出版、数字影像与舞台。"
      ],
      tags: ["原创音乐与专辑", "国漫短视频共创", "非遗读本与出版", "音乐歌舞剧与展演"],
      metrics: [
        { value: "12 首", label: "《风从何处来Ⅰ》精选作品" },
        { value: "1000+ 首", label: "非遗类诗词、歌曲（截至2025.02）" }
      ]
    },
    tea: {
      title: "新中式调饮 · 云汉国潮调饮实验室",
      tag: "05 · 新中式调饮 / 创新转化",
      image: "assets/images/service-tea.jpg",
      imageAlt: "一杯点缀花瓣的粉色调饮，放在窗边的木桌上",
      lead: "一盏茶，也可以很年轻。我们以云汉国潮调饮实验室为平台，把传统茶文化、时令风物与青年创意调进同一只杯中，探索非遗在茶饮里的当代表达。",
      photos: [
        { src: "assets/images/gallery-tea-team.jpg", alt: "2025国际茶日国潮新式调饮专场，师生与嘉宾在主题背景前合影", caption: "2025 国际茶日 · 国潮新式调饮专场" },
        { src: "assets/images/gallery-tea-lab.jpg", alt: "调饮师培训班的学员身穿围裙，手捧自制茶饮合影", caption: "调饮师培训 · 学员手捧自制茶饮" },
        { src: "assets/images/tea-lab-pour.jpg", alt: "调饮实操课堂上，学员将调好的茶饮倒入出品杯", caption: "调饮实操 · 从量杯到出品杯" }
      ],
      facts: [
        "2025年4月3日，中国茶文化高校传播深信基地揭牌仪式暨春季非遗论见在深信院诗经基地举行，为茶文化在高校的传播搭建新平台。",
        "2025年5月8日，首届大学生创业就业项目调饮师培训考证班开班。四天课程涵盖理论知识、实践操作、商业策划与真实运营案例，企业同时提供设备、原料与实习就业机会。",
        "2025年5月21日国际茶日，“茶和天下·共享非遗”——“国潮新式调饮”专场举行，以创意调饮与文化分享连接传统和现代。",
        "从咖啡评鉴、手冲体验，到校园开放日、毕业典礼与教师节特调，调饮活动走进校园日常；2025年6月28日举行调饮师证书颁发仪式。",
        "2025年11月，云汉国潮调饮实验室在深圳首届校园斗茶大赛暨深信第七届斗茶大赛上揭牌，并聘任实验室特聘专家。",
        "团队还走进陆河油柑节等地方风物场景，以新鲜油柑与醇厚茶汤探索地域特色调饮，把田间地头的风物带进杯中。"
      ],
      tags: ["国际茶日主题活动", "调饮师培训与考证", "校园双创与产教融合", "地域特色饮品研发"],
      metrics: [
        { value: "2025", label: "云汉国潮调饮实验室揭牌" },
        { value: "1 个", label: "国潮调饮实验室" }
      ]
    },
    expert: {
      title: "非遗顾问与导师网络",
      tag: "06 · 专家与师资 / 教育传习",
      image: "assets/images/classroom.jpg",
      imageAlt: "非遗导师在传习课堂上与学员围坐长桌交流",
      lead: "一群懂非遗、爱非遗的人，是传承最坚实的底气。研究所汇聚非遗顾问、非遗导师与校企运营团队，为课程、活动、研究与基地建设提供持续的专业支持。",
      photos: [
        { src: "assets/images/gallery-guidance.jpg", alt: "苑利教授、顾军教授等专家在研究所指导工作后合影", caption: "专家指导 · 苑利教授、顾军教授与研究所成员" },
        { src: "assets/images/field-bamboo-master.jpg", alt: "瑞金传统竹编传承人手持刻刀，伏案雕刻竹制动物", caption: "非遗导师 · 瑞金传统竹编传承人" },
        { src: "assets/images/forum-speakers.jpg", alt: "四位嘉宾在非遗论见现场先后分享观点", caption: "专家、传承人与行业代表在论见现场分享" }
      ],
      facts: [
        "截至2025年2月，研究所聘请非遗顾问67位、非遗导师119位，并组建校企合作管理运营团队。",
        "2024年11月16日，中国艺术研究院研究员、博士生导师、北京非物质文化遗产发展基金会理事长苑利教授，北京联合大学二级教授、文化遗产研究所所长顾军教授莅临研究所指导工作；苑利教授受聘为“湾区+老区”非遗新路径探索项目组专家。",
        "非遗顾问来自高校、文化馆、行业协会、茶文化、非遗保护、工艺美术与文化产业等领域，为研究所发展提供专业指导。",
        "非遗导师由非遗传承人组成，承担传习授课、讲座、研学与基地带徒；画册专设非遗顾问、非遗导师名录，记录这支专业力量。",
        "自2022年起，研究所为多家传习基地、团队与文创品牌授予“优秀”称号，涵盖手艺工场、汝瓷、旗袍、茶文化、香文化与非遗文创等方向。",
        "通过专家指导、师资授课与基地共建，把专业经验带进课程、展演、田野调查与文创研发。"
      ],
      tags: ["专家论证与顾问咨询", "非遗导师授课", "课程与传习班共建", "非遗传习基地合作"],
      metrics: [
        { value: "67 位", label: "非遗顾问（截至2025.02）" },
        { value: "119 位", label: "非遗导师（截至2025.02）" }
      ]
    }
  };

  const dialog = $("#service-dialog");

  if (dialog && typeof dialog.showModal === "function") {
    const setText = (id, value) => {
      const el = document.getElementById(id);
      if (el) el.textContent = value;
    };

    const openService = (key) => {
      const data = services[key];
      if (!data) return;
      setText("dialog-title", data.title);
      setText("dialog-tag", data.tag);
      setText("dialog-lead", data.lead);

      const image = $("#dialog-image");
      if (image) {
        image.src = data.image;
        image.alt = data.imageAlt;
      }

      const gallery = $("#dialog-gallery");
      if (gallery) {
        gallery.replaceChildren(
          ...(data.photos || []).map((item) => {
            const figure = document.createElement("figure");
            const photo = document.createElement("img");
            const caption = document.createElement("figcaption");
            photo.src = item.src;
            photo.alt = item.alt;
            photo.loading = "lazy";
            photo.decoding = "async";
            caption.textContent = item.caption;
            figure.append(photo, caption);
            return figure;
          })
        );
      }

      const facts = $("#dialog-facts");
      if (facts) {
        facts.replaceChildren(
          ...data.facts.map((text) => {
            const li = document.createElement("li");
            li.textContent = text;
            return li;
          })
        );
      }

      const tags = $("#dialog-tags");
      if (tags) {
        tags.replaceChildren(
          ...data.tags.map((text) => {
            const span = document.createElement("span");
            span.textContent = text;
            return span;
          })
        );
      }

      const metrics = $("#dialog-metrics");
      if (metrics) {
        metrics.replaceChildren(
          ...data.metrics.map((item) => {
            const wrap = document.createElement("div");
            wrap.className = "dialog-metric";
            const strong = document.createElement("strong");
            strong.textContent = item.value;
            const label = document.createElement("span");
            label.textContent = item.label;
            wrap.append(strong, label);
            return wrap;
          })
        );
      }

      const cta = $("#dialog-cta");
      if (cta) cta.href = "contact.html?topic=" + encodeURIComponent(key);

      dialog.showModal();
      root.classList.add("modal-open");
    };

    $$("[data-service]").forEach((button) => {
      button.addEventListener("click", () => openService(button.dataset.service));
    });

    const closeButton = $(".dialog-close", dialog);
    if (closeButton) closeButton.addEventListener("click", () => dialog.close());
    dialog.addEventListener("click", (event) => {
      if (event.target === dialog) dialog.close();
    });
    dialog.addEventListener("close", () => {
      root.classList.remove("modal-open");
      const url = new URL(window.location.href);
      if (url.searchParams.has("service")) {
        url.searchParams.delete("service");
        window.history.replaceState(null, "", url.pathname + url.search + url.hash);
      }
    });

    const requestedService = new URLSearchParams(window.location.search).get("service");
    if (requestedService && Object.prototype.hasOwnProperty.call(services, requestedService)) {
      window.setTimeout(() => openService(requestedService), 180);
    }
  }

  const filterButtons = $$(".filter-btn");
  const productCards = $$(".product-card");
  const productCount = $("#product-count");

  if (filterButtons.length && productCards.length) {
    filterButtons.forEach((button) => {
      button.addEventListener("click", () => {
        const filter = button.dataset.filter || "all";
        filterButtons.forEach((item) => item.setAttribute("aria-pressed", String(item === button)));
        let visible = 0;
        productCards.forEach((card) => {
          const show = filter === "all" || card.dataset.group === filter;
          card.hidden = !show;
          if (show) visible += 1;
        });
        if (productCount) productCount.innerHTML = "共 <strong>" + visible + "</strong> 项产品与服务";
      });
    });
  }

  /* ---------------------------------------------------------------------
     5. Contact page: copy buttons, topic preselect, email draft builder
     --------------------------------------------------------------------- */
  const topicLabels = {
    forum: "展演与论坛",
    teaching: "非遗进校园、社区与企业",
    research: "田野调查与交流",
    creative: "文创与演艺",
    tea: "新中式调饮",
    expert: "专家与师资",
    other: "其他合作"
  };

  const copyButtons = $$("[data-copy]");
  if (copyButtons.length) {
    const live = document.createElement("span");
    live.className = "sr-only";
    live.setAttribute("aria-live", "polite");
    document.body.appendChild(live);

    copyButtons.forEach((button) => {
      button.addEventListener("click", async () => {
        const ok = await copyText(button.dataset.copy || "");
        live.textContent = ok ? "已复制到剪贴板" : "复制失败，请手动选择复制";
        if (!ok) return;
        button.classList.add("is-copied");
        const use = button.querySelector("use");
        if (use) use.setAttribute("href", "#i-check");
        button.setAttribute("aria-label", "已复制");
        button.title = "已复制";
        window.setTimeout(() => {
          button.classList.remove("is-copied");
          if (use) use.setAttribute("href", "#i-copy");
          const label = button.dataset.label || "";
          if (label) button.setAttribute("aria-label", label);
          button.title = label;
        }, 1800);
      });
      button.dataset.label = button.getAttribute("aria-label") || "";
    });
  }

  const form = $("#inquiry-form");
  if (form) {
    const result = $("#inquiry-result");
    const preview = $("#result-preview");
    const mailtoLink = $("#mailto-link");
    const copyInquiry = $("#copy-inquiry");
    const copyLabel = $("#copy-label");
    const editInquiry = $("#edit-inquiry");
    const topicSelect = $("#inq-topic");
    const topicChip = $("#topic-chip");
    const recipients = "3186217518@qq.com";
    let lastMailText = "";

    const preset = new URLSearchParams(window.location.search).get("topic");
    if (preset && Object.prototype.hasOwnProperty.call(topicLabels, preset)) {
      topicSelect.value = preset;
      if (topicChip) {
        topicChip.hidden = false;
        topicChip.textContent = "你正在咨询：" + topicLabels[preset];
      }
    }

    const setError = (name, message) => {
      const control = name === "consent" ? $("#inq-consent") : form.elements.namedItem(name);
      if (!control) return;
      const field = control.closest(".field");
      const error = document.getElementById("err-" + name);
      if (field) field.classList.toggle("has-error", Boolean(message));
      control.setAttribute("aria-invalid", message ? "true" : "false");
      if (error) error.textContent = message || "";
    };

    const clearErrors = () => {
      ["name", "contact", "topic", "message", "consent"].forEach((name) => setError(name, ""));
    };

    const validate = (values) => {
      const errors = {};
      if (!values.name) errors.name = "请填写你的姓名或称呼。";
      if (!values.contact) {
        errors.contact = "请留下手机号或邮箱，方便我们回复。";
      } else if (values.contact.includes("@")) {
        if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(values.contact)) {
          errors.contact = "邮箱格式好像不太对，请检查一下。";
        }
      } else if (!/^[+\d][\d\s\-()]{6,19}$/.test(values.contact)) {
        errors.contact = "请填写有效的手机号或邮箱。";
      }
      if (!values.topic || !Object.prototype.hasOwnProperty.call(topicLabels, values.topic)) {
        errors.topic = "请选择一个咨询方向。";
      }
      if (!values.message) {
        errors.message = "请简单说说你的需求。";
      } else if (values.message.length < 5) {
        errors.message = "请再补充一点需求说明（至少5个字），方便我们理解你的想法。";
      }
      if (!values.consent) errors.consent = "请勾选同意，我们才能将你的信息用于本次咨询联系。";
      return errors;
    };

    ["inq-name", "inq-contact", "inq-topic", "inq-message", "inq-consent"].forEach((id) => {
      const control = document.getElementById(id);
      if (!control) return;
      const name = id.replace("inq-", "");
      const handler = () => setError(name, "");
      control.addEventListener("input", handler);
      control.addEventListener("change", handler);
    });

    form.addEventListener("submit", (event) => {
      event.preventDefault();
      clearErrors();
      const values = {
        name: form.elements.namedItem("name").value.trim(),
        org: form.elements.namedItem("org").value.trim(),
        contact: form.elements.namedItem("contact").value.trim(),
        topic: form.elements.namedItem("topic").value,
        message: form.elements.namedItem("message").value.trim(),
        consent: form.elements.namedItem("consent").checked
      };
      const errors = validate(values);
      const errorNames = Object.keys(errors);
      if (errorNames.length) {
        errorNames.forEach((name) => setError(name, errors[name]));
        const first = errorNames[0] === "consent" ? $("#inq-consent") : form.elements.namedItem(errorNames[0]);
        if (first) first.focus({ preventScroll: false });
        return;
      }

      const subject = "【官网咨询】" + topicLabels[values.topic] + "｜" + values.name + (values.org ? " · " + values.org : "");
      const lines = [
        "你好，非遗一家：",
        "",
        "姓名：" + values.name,
        values.org ? "单位 / 机构：" + values.org : "",
        "联系方式：" + values.contact,
        "咨询方向：" + topicLabels[values.topic],
        "",
        "需求说明：",
        values.message,
        "",
        "（此咨询来自“非遗一家”官网联系表单）"
      ].filter((line) => line !== "");
      lastMailText = lines.join("\n");
      const mailtoHref = "mailto:" + recipients + "?subject=" + encodeURIComponent(subject) + "&body=" + encodeURIComponent(lastMailText);

      if (preview) preview.textContent = "收件人：" + recipients + "\n主题：" + subject + "\n\n" + lastMailText;
      if (mailtoLink) mailtoLink.href = mailtoHref;
      if (copyLabel) copyLabel.textContent = "复制咨询内容";
      form.hidden = true;
      if (result) {
        result.hidden = false;
        result.focus({ preventScroll: true });
        result.scrollIntoView({ behavior: reduceMotion ? "auto" : "smooth", block: "nearest" });
      }
    });

    if (copyInquiry) {
      copyInquiry.addEventListener("click", async () => {
        if (!lastMailText) return;
        const ok = await copyText(lastMailText);
        if (copyLabel) copyLabel.textContent = ok ? "已复制，可粘贴发送" : "复制失败，请手动选择复制";
        copyInquiry.classList.toggle("is-copied", ok);
        if (ok) {
          window.setTimeout(() => {
            if (copyLabel) copyLabel.textContent = "复制咨询内容";
            copyInquiry.classList.remove("is-copied");
          }, 2400);
        }
      });
    }

    if (editInquiry && result) {
      editInquiry.addEventListener("click", () => {
        result.hidden = true;
        form.hidden = false;
        const first = $("#inq-name");
        if (first) first.focus({ preventScroll: false });
        if (copyInquiry) copyInquiry.classList.remove("is-copied");
        if (copyLabel) copyLabel.textContent = "复制咨询内容";
        form.scrollIntoView({ behavior: reduceMotion ? "auto" : "smooth", block: "center" });
      });
    }
  }
})();
