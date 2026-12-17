import { useEffect as e, useRef as t, useState as n } from "/ui3/assets/index-CGcTZU8Z.js?v=bridge60";
import { Survey as r, db as i, mount as a, useSuiteWatch as o } from "/ui3/assets/index-CGcTZU8Z.js?v=bridge60";
import { Fragment as s, jsx as c, jsxs as l } from "/ui3/assets/index-CGcTZU8Z.js?v=bridge60";
//#region src/experiment.ts
var u = Array.from({ length: 10 }, (e, t) => `ui3-p${String(t + 1).padStart(2, "0")}`), d = (e) => e.replace("ui3-", "").toUpperCase(), f = Array.from({ length: 23 }, (e, t) => 600 + t * 30);
f.filter((e) => e < 840), f.filter((e) => e >= 840 && e < 1080), f.filter((e) => e >= 1080);
var p = [
	"日",
	"月",
	"火",
	"水",
	"木",
	"金",
	"土"
], m = (e) => String(e).padStart(2, "0"), h = (e) => `${Math.floor(e / 60) % 24}:${m(e % 60)}`, g = (e) => `${e / 60}時間`, _ = (e) => {
	let [t, n, r] = e.split("-").map(Number);
	return new Date(t, n - 1, r);
}, v = (e) => {
	let t = _(e);
	return `${t.getMonth() + 1}月${t.getDate()}日（${p[t.getDay()]}）`;
}, y = (e) => {
	let t = new Date(e);
	return `${t.getHours()}:${m(t.getMinutes())}`;
}, b = (e) => `今度、カフェで${e}時間だけでもお話ししませんか？`, x = (e) => e.findIndex((e) => e.body === b(1) || e.body === b(2));
function S(e) {
	let t = x(e);
	if (t < 0) return null;
	let n = e[t];
	return {
		hours: n.body === b(1) ? 1 : 2,
		replied: e.slice(t + 1).some((e) => e.side !== n.side)
	};
}
function C(e, t, n) {
	if (n !== "female") return null;
	let r = x(e);
	return r < 0 || e[r].side === t || e.slice(r + 1).some((e) => e.side === t) ? null : e[r].id;
}
var w = "2026-12-20T13:00";
function T(e) {
	let t = x(e);
	if (t < 0) return [];
	let n = e[t].side, r = e.slice(t + 1).find((e) => e.side !== n && /^(?:はい[、,！!\s]*)?(?:いい|良い)ですよ[!！。\s]*$/u.test(e.body.trim()));
	if (!r) return [];
	let [i, a] = w.split("T"), [o, s] = a.split(":").map(Number), c = h(o * 60 + s + (e[t].body === b(1) ? 60 : 120));
	return [
		`では、${v(i)}の${a}からはどうですか？`,
		`大丈夫です。${c}までですね。`,
		"はい。当日はよろしくお願いします！",
		"こちらこそ、よろしくお願いします。"
	].map((e, t) => ({
		id: "schedule-" + t,
		side: t % 2 ? r.side : n,
		body: e
	}));
}
function E(e) {
	let t = e === "male" ? "participant" : "researcher";
	return [
		{
			side: t,
			body: "到着しました！今日はどんな服装ですか？"
		},
		{
			side: t === "participant" ? "researcher" : "participant",
			body: "白いコートを着ています。お店の入口にいます！"
		},
		{
			side: t,
			body: "見つけました！"
		}
	].map(({ body: e, side: t }, n) => ({
		id: "meeting-" + n,
		body: e,
		side: t
	}));
}
function D(e, t, n, r) {
	let i = T(e), a = E(t), o = n.find((e) => e.action === "day"), s = (e) => n.filter((t) => t.action === "step" && t.plan.phase === e).map((e) => e.at), c = s("suggested"), l = o ? [o.at, ...s("day")] : [], u = [...i.slice(0, c.length).map((e, t) => ({
		...e,
		at: c[t]
	})), ...a.slice(0, l.length).map((e, t) => ({
		...e,
		at: l[t]
	}))], d;
	return r === "suggested" && i.length ? d = c.length < i.length ? {
		action: "step",
		label: `日程調整（${c.length + 1}/${i.length}）`
	} : {
		action: "day",
		label: "デート当日へ（待ち合わせ 1/3）"
	} : r === "day" && o && (d = l.length < a.length ? {
		action: "step",
		label: `待ち合わせ（${l.length + 1}/${a.length}）`
	} : {
		action: "notify",
		label: "終了通知を表示"
	}), {
		lines: u,
		next: d
	};
}
var O = {
	male: {
		name: "たいが",
		label: "たいが（22歳・大学4年生）",
		img: "/ui3/assets/haruto-zzjqTduZ.webp",
		hobby: "カフェ巡り、ドライブ、音楽鑑賞",
		bio: "「都内の大学4年生です！休日はドライブがてら落ち着いたカフェに行って、ゆっくり音楽を聴いて過ごすことが多いです☕️🎵 お互いのおすすめのお店を教え合ったり、楽しくお話しできたら嬉しいです。よろしくお願いします！」"
	},
	female: {
		name: "ななみ",
		label: "ななみ（22歳・大学4年生）",
		img: "/ui3/assets/nanami-BkYSOIl3.webp",
		hobby: "カフェ巡り、写真、音楽鑑賞",
		bio: "「はじめまして！都内の大学4年生です。休日は静かなカフェを巡ったり、旅行先で写真を撮るのが好きです📷✨ お互いに気を遣わず、話すテンポが合う方と出会えたらいいなと思っています！気軽にメッセージしてください😊」"
	}
}, k = [
	{
		role: "male",
		text: "休日は何をしていることが多いですか？",
		ago: 9
	},
	{
		role: "female",
		text: "カフェ巡りが好きで、よく行きます！",
		ago: 7
	},
	{
		role: "male",
		text: "カフェ巡り好きなんですね！",
		ago: 6
	}
];
function A({ name: e, size: t = 20, stroke: n = 1.8 }) {
	return /* @__PURE__ */ c("svg", {
		"aria-hidden": "true",
		width: t,
		height: t,
		viewBox: "0 0 24 24",
		fill: "none",
		stroke: "currentColor",
		strokeWidth: n,
		strokeLinecap: "round",
		strokeLinejoin: "round",
		children: {
			close: /* @__PURE__ */ c("path", { d: "m7 7 10 10M17 7 7 17" }),
			send: /* @__PURE__ */ l(s, { children: [/* @__PURE__ */ c("path", { d: "m22 2-7 20-4-9-9-4Z" }), /* @__PURE__ */ c("path", { d: "M22 2 11 13" })] }),
			clock: /* @__PURE__ */ l(s, { children: [/* @__PURE__ */ c("circle", {
				cx: "12",
				cy: "12",
				r: "8.5"
			}), /* @__PURE__ */ c("path", { d: "M12 7.5V12l3 2" })] }),
			check: /* @__PURE__ */ c("path", { d: "m5 12.5 4.5 4.5L19 7.5" }),
			calendar: /* @__PURE__ */ l(s, { children: [/* @__PURE__ */ c("rect", {
				x: "3.5",
				y: "5",
				width: "17",
				height: "15",
				rx: "3"
			}), /* @__PURE__ */ c("path", { d: "M3.5 10h17M8 3v4M16 3v4" })] }),
			bell: /* @__PURE__ */ l(s, { children: [/* @__PURE__ */ c("path", { d: "M6 16V11a6 6 0 0 1 12 0v5l1.5 2h-15Z" }), /* @__PURE__ */ c("path", { d: "M10 20.5a2.2 2.2 0 0 0 4 0" })] }),
			users: /* @__PURE__ */ l(s, { children: [
				/* @__PURE__ */ c("circle", {
					cx: "9",
					cy: "8.5",
					r: "3.2"
				}),
				/* @__PURE__ */ c("path", { d: "M3.5 19a5.5 5.5 0 0 1 11 0" }),
				/* @__PURE__ */ c("path", { d: "M15.5 5.6a3.2 3.2 0 0 1 0 5.8M17.5 14.2A5.5 5.5 0 0 1 20.5 19" })
			] }),
			arrow: /* @__PURE__ */ c("path", { d: "M5 12h13M13 7l5 5-5 5" }),
			repeat: /* @__PURE__ */ l(s, { children: [
				/* @__PURE__ */ c("path", { d: "M4 11a7 7 0 0 1 12-4.9L18 8" }),
				/* @__PURE__ */ c("path", { d: "M18 3.5V8h-4.5" }),
				/* @__PURE__ */ c("path", { d: "M20 13a7 7 0 0 1-12 4.9L6 16" }),
				/* @__PURE__ */ c("path", { d: "M6 20.5V16h4.5" })
			] }),
			sun: /* @__PURE__ */ l(s, { children: [/* @__PURE__ */ c("circle", {
				cx: "12",
				cy: "12",
				r: "4"
			}), /* @__PURE__ */ c("path", { d: "M12 2.5v2M12 19.5v2M4.6 4.6 6 6M18 18l1.4 1.4M2.5 12h2M19.5 12h2M4.6 19.4 6 18M18 6l1.4-1.4" })] }),
			spark: /* @__PURE__ */ c("path", { d: "M12 3.5 13.7 9 19 10.5 13.7 12 12 17.5 10.3 12 5 10.5 10.3 9Z" })
		}[e]
	});
}
function j({ role: e, size: t }) {
	let n = O[e];
	return /* @__PURE__ */ c("div", {
		className: `avatar ${t === "small" ? "avatar-small" : t === "tiny" ? "avatar-tiny" : ""}`,
		"aria-label": `${n.name}のプロフィール画像`,
		children: /* @__PURE__ */ c("img", {
			src: n.img,
			alt: ""
		})
	});
}
function M(n, r) {
	let i = t(null), a = t(r);
	return a.current = r, e(() => {
		let e = i.current;
		if (!n || !e) return;
		let t = new IntersectionObserver((e) => {
			e.some((e) => e.isIntersecting && e.intersectionRatio > .4) && (t.disconnect(), a.current());
		}, { threshold: [.4, 1] });
		return t.observe(e), () => t.disconnect();
	}, [n]), i;
}
function ee({ invite: r }) {
	let [i, a] = n(), [o, s] = n(!1), u = t(null);
	e(() => {
		i && u.current?.scrollIntoView({ block: "nearest" });
	}, [i]);
	async function d() {
		if (!(!i || o)) {
			s(!0);
			try {
				await r(b(i), crypto.randomUUID());
			} finally {
				s(!1);
			}
		}
	}
	return /* @__PURE__ */ l("div", {
		className: "qd-suggest cafe",
		ref: u,
		children: [
			/* @__PURE__ */ l("div", {
				className: "qd-brand",
				children: [/* @__PURE__ */ c("svg", {
					width: "21",
					height: "21",
					viewBox: "0 0 24 24",
					fill: "none",
					stroke: "currentColor",
					strokeWidth: "2",
					strokeLinecap: "round",
					"aria-hidden": "true",
					children: /* @__PURE__ */ c("path", { d: "M3 8h14v9a4 4 0 0 1-4 4H7a4 4 0 0 1-4-4zM17 9h2a3 3 0 0 1 0 6h-2M6 2v2m4-2v2m4-2v2" })
				}), "Quick初デート"]
			}),
			/* @__PURE__ */ c("h3", {
				className: "qd-suggest-title",
				children: "今度、短時間のカフェデートに誘ってみませんか？"
			}),
			/* @__PURE__ */ c("div", {
				className: "cafe-options",
				role: "radiogroup",
				"aria-label": "滞在時間",
				children: [1, 2].map((e) => /* @__PURE__ */ l("label", { children: [
					/* @__PURE__ */ c("input", {
						type: "radio",
						name: "hours",
						checked: i === e,
						disabled: o,
						onChange: () => a(e)
					}),
					e,
					"時間"
				] }, e))
			}),
			i && /* @__PURE__ */ l("div", {
				className: "cafe-preview",
				"aria-live": "polite",
				children: [/* @__PURE__ */ c("small", { children: "送信するメッセージ" }), b(i)]
			}),
			/* @__PURE__ */ c("button", {
				className: "qd-primary",
				disabled: !i || o,
				onClick: d,
				children: o ? "送信中…" : "このメッセージを送信する"
			})
		]
	});
}
function te({ p: e, myRole: t, partnerRole: n }) {
	let r = h(e.start + e.duration);
	return /* @__PURE__ */ l("div", {
		className: "qd-confirm",
		role: "status",
		children: [
			/* @__PURE__ */ l("div", {
				className: "qd-confirm-head",
				children: [
					/* @__PURE__ */ l("div", {
						className: "qd-pair",
						children: [
							/* @__PURE__ */ c(j, {
								role: t,
								size: "small"
							}),
							/* @__PURE__ */ c(j, {
								role: n,
								size: "small"
							}),
							/* @__PURE__ */ c("i", { children: /* @__PURE__ */ c(A, {
								name: "check",
								size: 11,
								stroke: 3
							}) })
						]
					}),
					/* @__PURE__ */ c("div", {
						className: "qd-confirm-title",
						children: "デートの予定が決まりました"
					}),
					/* @__PURE__ */ l("div", {
						className: "qd-confirm-sub",
						children: [
							O[t].name,
							"さん・",
							O[n].name,
							"さんが同意済み"
						]
					})
				]
			}),
			/* @__PURE__ */ l("div", {
				className: "qd-confirm-date",
				children: ["カフェ・", v(e.date)]
			}),
			/* @__PURE__ */ l("div", {
				className: "qd-tl",
				children: [
					/* @__PURE__ */ l("div", {
						className: "qd-tl-pt",
						children: [/* @__PURE__ */ c("span", {
							className: "qd-tl-time",
							children: h(e.start)
						}), /* @__PURE__ */ c("span", {
							className: "qd-tl-cap",
							children: "開始"
						})]
					}),
					/* @__PURE__ */ l("div", {
						className: "qd-tl-track",
						children: [
							/* @__PURE__ */ c("span", { className: "qd-tl-start" }),
							/* @__PURE__ */ c("span", {
								className: "qd-tl-bar",
								children: /* @__PURE__ */ c("em", { children: g(e.duration) })
							}),
							/* @__PURE__ */ c("span", {
								className: "qd-tl-end",
								children: /* @__PURE__ */ c(A, {
									name: "bell",
									size: 14,
									stroke: 2
								})
							})
						]
					}),
					/* @__PURE__ */ l("div", {
						className: "qd-tl-pt end",
						children: [/* @__PURE__ */ c("span", {
							className: "qd-tl-time",
							children: r
						}), /* @__PURE__ */ c("span", {
							className: "qd-tl-cap",
							children: "終了"
						})]
					})
				]
			}),
			/* @__PURE__ */ l("div", {
				className: "qd-notice-row",
				children: [/* @__PURE__ */ c("span", {
					className: "qd-notice-icon",
					children: /* @__PURE__ */ c(A, {
						name: "bell",
						size: 16,
						stroke: 2
					})
				}), /* @__PURE__ */ l("p", { children: [/* @__PURE__ */ c("b", { children: r }), "になると、お二人に同時に通知が届きます。"] })]
			})
		]
	});
}
function N({ p: e }) {
	return /* @__PURE__ */ c("div", {
		className: "system-message qd-day-label",
		children: /* @__PURE__ */ c("span", { children: v(e.date) })
	});
}
var P = "時間になりました！", F = "この後の予定は、お二人で決めましょう。";
function ne() {
	return /* @__PURE__ */ c("div", {
		className: "qd-scene qd-end",
		role: "status",
		children: /* @__PURE__ */ l("div", {
			className: "qd-scene-inner",
			children: [
				/* @__PURE__ */ c("div", {
					className: "qd-scene-eyebrow",
					children: /* @__PURE__ */ c(A, {
						name: "bell",
						size: 22
					})
				}),
				/* @__PURE__ */ c("h2", {
					id: "end-title",
					children: P
				}),
				/* @__PURE__ */ c("p", { children: F })
			]
		})
	});
}
function re({ refEl: e }) {
	return /* @__PURE__ */ l("div", {
		className: "qd-notice",
		ref: e,
		children: [/* @__PURE__ */ c("span", {
			className: "qd-notice-app",
			children: /* @__PURE__ */ c(A, {
				name: "bell",
				size: 16,
				stroke: 2
			})
		}), /* @__PURE__ */ l("div", { children: [/* @__PURE__ */ c("div", {
			className: "qd-notice-title",
			children: P
		}), /* @__PURE__ */ c("div", {
			className: "qd-notice-body",
			children: F
		})] })]
	});
}
function I({ state: r, me: i, nowMs: a, actions: o, notes: u, exitNote: d, advance: f }) {
	let p = i === "participant" ? r.participantGender : r.participantGender === "male" ? "female" : "male", m = p === "male" ? "female" : "male", g = O[m], _ = r.status === "not_started" || r.status === "in_progress", v = r.ready, [b, x] = n(!1), [w, T] = n(!1), [E, D] = n(""), [P, F] = n([]), [I, L] = n(!1), [R, z] = n(!document.hidden), B = t(null), V = t(/* @__PURE__ */ new Set()), H = (e, t) => {
		let n = `${r.epoch}:${e}`;
		V.current.has(n) || (V.current.add(n), t());
	};
	e(() => {
		x(!1), T(!1), F([]), L(!1);
	}, [r.epoch]);
	let U = t(null), W = v && _ && !r.dayAt && !r.confirmedAt ? C(r.messages, i, p) : null;
	e(() => {
		!W || U.current === W || (U.current = W, D((e) => e || "いいですよ"));
	}, [W]), e(() => {
		if (!v || b) return;
		let e = window.setTimeout(() => x(!0), r.proposals.length || r.messages.length ? 0 : 1400);
		return () => window.clearTimeout(e);
	}, [
		v,
		b,
		r.epoch
	]);
	let G = r.proposals.find((e) => e.id === r.confirmedId) ?? null, K = t(void 0);
	e(() => {
		let e = r.endAt, t = K.current === void 0 ? !!e && a() - e < 6e4 : !!e && K.current !== e;
		K.current = e ?? null, t && (T(!1), L(!0));
	}, [r.endAt]), e(() => {
		if (!I) return;
		H("notification_shown", () => o.track("notification_shown", { display: "fullscreen" }));
		let e, t = () => {
			clearTimeout(e), z(!document.hidden), document.hidden || (e = window.setTimeout(() => L(!1), 3e3));
		};
		return t(), document.addEventListener("visibilitychange", t), () => {
			clearTimeout(e), document.removeEventListener("visibilitychange", t);
		};
	}, [I]);
	let q = (e) => {
		let t = G;
		return t && r.endAt && e >= r.endAt ? h(t.start + t.duration + Math.floor((e - r.endAt) / 6e4)) : t && r.dayAt && e >= r.dayAt ? h(Math.min(t.start + Math.floor((e - r.dayAt) / 6e4), t.start + t.duration - 1)) : y(e);
	}, J = r.startedAt ?? a(), Y = [];
	if (v) {
		k.forEach((e, t) => Y.push({
			k: "fixed",
			i: t,
			at: -3 + t
		})), _ && b && !r.proposals.length && !S(r.messages) && Y.push({
			k: "suggest",
			at: 0
		}), r.dayAt && G && Y.push({
			k: "day",
			at: r.dayAt
		});
		let e = new Set(r.messages.map((e) => e.id));
		for (let t of [...r.messages, ...P.filter((t) => !e.has(t.id))]) Y.push({
			k: "msg",
			m: t,
			at: t.at
		});
		r.confirmedAt && G && Y.push({
			k: "confirm",
			at: r.confirmedAt
		}), r.endAt && G && Y.push({
			k: "notice",
			at: r.endAt
		}), Y.sort((e, t) => e.at - t.at);
	}
	e(() => {
		let e = B.current;
		e && e.scrollTo({
			top: e.scrollHeight,
			behavior: "smooth"
		});
	}, [
		Y.length,
		r.messages.length,
		b,
		r.proposals.map((e) => `${e.pAgreedAt}${e.rAgreedAt}`).join()
	]);
	let X = M(v && _, () => H("chat_shown", () => o.track("chat_shown"))), ie = M(!!r.endAt && !!G, () => H("notice_viewed", () => o.track("notification_shown", { display: "chat" })));
	async function Z(e) {
		e?.preventDefault();
		let t = E.trim();
		if (!t || !_ || !b) return;
		let n = crypto.randomUUID(), r = {
			id: n,
			side: i,
			body: t,
			at: a(),
			pending: !0
		};
		F((e) => [...e, r]), D("");
		let s = await o.send(t, n);
		F((e) => e.filter((e) => e.id !== n)), s || D((e) => e || t);
	}
	let Q = r.status === "completed", $ = R && I && !!G && _, ae = v && !_ && !Q;
	return /* @__PURE__ */ l(s, { children: [/* @__PURE__ */ l("section", {
		className: "phone",
		"aria-label": "チャット画面",
		inert: $,
		children: [
			/* @__PURE__ */ c("header", {
				className: "chat-header",
				children: /* @__PURE__ */ c("button", {
					className: "profile profile-button",
					disabled: !v,
					onClick: () => {
						T(!0), o.track("profile_opened");
					},
					"aria-label": `${g.name}のプロフィールを見る`,
					children: v && /* @__PURE__ */ l(s, { children: [/* @__PURE__ */ l("div", {
						className: "avatar-wrap",
						children: [/* @__PURE__ */ c(j, {
							role: m,
							size: "small"
						}), /* @__PURE__ */ c("span", { className: "online-dot" })]
					}), /* @__PURE__ */ c("div", { children: /* @__PURE__ */ c("div", {
						className: "profile-name",
						children: g.name
					}) })] })
				})
			}),
			/* @__PURE__ */ l("div", {
				className: "message-list",
				ref: B,
				children: [
					u,
					!v && /* @__PURE__ */ l("div", {
						className: "standby",
						children: [/* @__PURE__ */ c("div", {
							className: "standby-title",
							children: "まもなく開始します"
						}), /* @__PURE__ */ c("p", { children: "準備が整うまで、この画面のままお待ちください。" })]
					}),
					v && /* @__PURE__ */ c("div", {
						className: "day-label",
						ref: X,
						children: "今日"
					}),
					Y.map((e) => {
						switch (e.k) {
							case "fixed": {
								let t = k[e.i], n = t.role === p;
								return /* @__PURE__ */ l("div", {
									className: `message-row ${n ? "mine" : ""}`,
									children: [!n && /* @__PURE__ */ c(j, {
										role: m,
										size: "small"
									}), /* @__PURE__ */ l("div", { children: [/* @__PURE__ */ c("div", {
										className: "bubble",
										children: t.text
									}), /* @__PURE__ */ c("div", {
										className: "message-time",
										children: y(J - t.ago * 6e4)
									})] })]
								}, `f${e.i}`);
							}
							case "suggest": return /* @__PURE__ */ c(ee, { invite: o.invite }, r.epoch);
							case "msg": {
								let t = e.m.side === i;
								return /* @__PURE__ */ l("div", {
									className: `message-row ${t ? "mine" : ""} ${e.m.pending ? "pending" : ""}`,
									children: [!t && /* @__PURE__ */ c(j, {
										role: m,
										size: "small"
									}), /* @__PURE__ */ l("div", { children: [/* @__PURE__ */ c("div", {
										className: "bubble",
										children: e.m.body
									}), /* @__PURE__ */ c("div", {
										className: "message-time",
										children: e.m.pending ? "送信中" : q(e.m.at)
									})] })]
								}, e.m.id);
							}
							case "confirm": return G && /* @__PURE__ */ c(te, {
								p: G,
								myRole: p,
								partnerRole: m
							}, "confirm");
							case "day": return G && /* @__PURE__ */ c(N, { p: G }, "day");
							case "notice": return G && /* @__PURE__ */ c(re, { refEl: ie }, "notice");
						}
					}),
					ae && /* @__PURE__ */ c("div", {
						className: "system-message",
						children: /* @__PURE__ */ c("span", { children: "体験は終了しました。実験者の指示に従ってください。" })
					})
				]
			}),
			f,
			/* @__PURE__ */ l("form", {
				className: "composer",
				onSubmit: Z,
				children: [/* @__PURE__ */ c("textarea", {
					value: E,
					onChange: (e) => D(e.target.value),
					onKeyDown: (e) => {
						e.key === "Enter" && !e.shiftKey && !e.nativeEvent.isComposing && e.keyCode !== 229 && (e.preventDefault(), Z());
					},
					rows: 1,
					disabled: !v || !_ || !b,
					placeholder: "メッセージを書く",
					"aria-label": "メッセージ"
				}), /* @__PURE__ */ c("button", {
					className: "send-button",
					type: "submit",
					disabled: !E.trim() || !_ || !b,
					"aria-label": "送信",
					children: /* @__PURE__ */ c(A, {
						name: "send",
						size: 19
					})
				})]
			}),
			w && /* @__PURE__ */ c("div", {
				className: "modal-layer profile-layer",
				onClick: () => {
					T(!1), o.track("profile_closed");
				},
				children: /* @__PURE__ */ l("div", {
					className: "invite-card profile-card",
					role: "dialog",
					"aria-modal": "true",
					"aria-label": `${g.name}のプロフィール`,
					onClick: (e) => e.stopPropagation(),
					children: [
						/* @__PURE__ */ c("button", {
							className: "modal-close",
							onClick: () => {
								T(!1), o.track("profile_closed");
							},
							"aria-label": "閉じる",
							children: /* @__PURE__ */ c(A, {
								name: "close",
								size: 20
							})
						}),
						/* @__PURE__ */ c(j, { role: m }),
						/* @__PURE__ */ l("dl", { children: [
							/* @__PURE__ */ c("dt", { children: "名前" }),
							/* @__PURE__ */ c("dd", { children: g.label }),
							/* @__PURE__ */ c("dt", { children: "趣味" }),
							/* @__PURE__ */ c("dd", { children: g.hobby }),
							/* @__PURE__ */ c("dt", { children: "自己紹介文" }),
							/* @__PURE__ */ c("dd", { children: g.bio })
						] })
					]
				})
			}),
			Q && /* @__PURE__ */ c("div", {
				className: "qd-finish",
				children: /* @__PURE__ */ l("div", {
					className: "qd-finish-card",
					children: [
						/* @__PURE__ */ c("span", {
							className: "qd-finish-icon",
							children: /* @__PURE__ */ c(A, {
								name: "check",
								size: 26,
								stroke: 2.2
							})
						}),
						/* @__PURE__ */ c("h2", { children: "体験は以上で終了です" }),
						/* @__PURE__ */ l("p", { children: [
							"ご協力ありがとうございました。",
							/* @__PURE__ */ c("br", {}),
							"続いて、質問票へのご回答をお願いします。"
						] }),
						d
					]
				})
			})
		]
	}), $ && /* @__PURE__ */ c(ne, {})] });
}
//#endregion
//#region src/ResearcherControls.tsx
function L({ playing: e, messages: r, phase: i, seen: a, busy: o, run: u }) {
	let [d, f] = n(!1), p = t(null), m = i === "notified" && a && !o, h = S(r);
	return /* @__PURE__ */ l(s, { children: [
		/* @__PURE__ */ c("button", {
			className: "rp-toggle",
			"aria-expanded": d,
			onClick: () => f(!d),
			children: "研究者用"
		}),
		i !== "completed" && /* @__PURE__ */ l(s, { children: [/* @__PURE__ */ c("button", {
			className: "end-button",
			disabled: !m,
			title: m ? "参加者の質問票に進む" : "参加者の画面に終了通知が表示されると終了できます",
			onClick: () => {
				f(!1), p.current?.showModal();
			},
			children: "終了"
		}), /* @__PURE__ */ l("dialog", {
			className: "qd-end-dialog",
			ref: p,
			"aria-labelledby": "finish-title",
			children: [
				/* @__PURE__ */ c("h2", {
					id: "finish-title",
					children: "体験を終了しますか？"
				}),
				/* @__PURE__ */ c("p", { children: "終了すると、参加者の画面に質問票が表示されます。" }),
				/* @__PURE__ */ l("div", { children: [/* @__PURE__ */ c("button", {
					onClick: () => p.current?.close(),
					children: "キャンセル"
				}), /* @__PURE__ */ c("button", {
					className: "rp-primary",
					disabled: !m,
					onClick: () => {
						p.current?.close(), u("finish");
					},
					children: "終了する"
				})] })
			]
		})] }),
		d && /* @__PURE__ */ c("aside", {
			className: "rp-panel",
			children: /* @__PURE__ */ l("div", {
				className: "rp-form",
				children: [
					/* @__PURE__ */ c("div", {
						className: "rp-title",
						children: "UI③ 実験進行"
					}),
					i === "proposed" && /* @__PURE__ */ c("p", { children: "旧版の未確定の予定があります。実験を切り替える際に初期化してください。" }),
					e && /* @__PURE__ */ c("p", { children: "パネルを閉じ、チャット画面をクリックして1つずつ進めてください。" }),
					!e && i === "suggested" && /* @__PURE__ */ c("p", { children: h?.replied ? "チャットで合意を確認したら進んでください。" : "お誘いと相手の返信を待っています。" }),
					!e && (i === "confirmed" || i === "suggested" && h?.replied) && /* @__PURE__ */ c("button", {
						className: "rp-primary",
						disabled: o,
						onClick: async () => {
							await u("day", {
								start: "2026-12-20T13:00",
								count: r.length,
								mode: "click"
							}) && f(!1);
						},
						children: "デート当日に進む"
					}),
					i === "notified" && !a && /* @__PURE__ */ c("p", { children: "参加者側の通知表示を待っています。" }),
					i === "notified" && a && /* @__PURE__ */ c("p", { children: "参加者に通知が表示されました。右上の「終了」を押すと質問票へ進めます。" }),
					/* @__PURE__ */ c("button", {
						className: "rp-danger",
						disabled: o,
						onClick: () => {
							confirm("UI③のみ初期化しますか？ 過去の実験記録は残ります。") && u("reset");
						},
						children: "UI③を初期化"
					})
				]
			})
		})
	] });
}
//#endregion
//#region src/quickDateAdapter.ts
function R(e) {
	let t = [], n;
	for (let { action: r, side: i, at: a, plan: o } of e.history) if (r === "propose" || r === "confirm" || r === "day" && !n && o?.start) {
		n && (n.supersededAt = a);
		let [e, r] = o.start.split("T"), [s, c] = r.split(":").map(Number);
		n = {
			id: o.proposal,
			rev: t.length + 1,
			by: i,
			date: e,
			start: s * 60 + c,
			duration: o.hours * 60,
			at: a,
			pAgreedAt: null,
			rAgreedAt: null,
			supersededAt: null
		}, t.push(n);
	} else r === "agree" && n && n.id === o.proposal && (i === "participant" ? n.pAgreedAt = a : n.rAgreedAt = a);
	let r = (t) => e.history.find((e) => e.action === t)?.at ?? null, i = e.history.find((e) => (e.action === "agree" || e.action === "confirm") && e.plan.phase === "confirmed");
	return {
		epoch: e.epoch,
		now: e.now,
		ready: e.ready,
		side: e.side,
		participantGender: e.participantGender,
		status: e.status,
		messages: e.messages.map((e) => ({
			...e,
			id: e.id.split(":").pop(),
			at: e.sentAt
		})),
		proposals: t,
		startedAt: r("suggested"),
		confirmedAt: i?.at ?? null,
		confirmedId: i?.plan.proposal ?? (r("day") ? n?.id : null) ?? null,
		dayAt: r("day"),
		endAt: r("notify"),
		endedAt: r("finish") ?? r("interrupt")
	};
}
//#endregion
//#region src/quickDateApi.ts
var z = new URLSearchParams(location.search), B = z.get("room") || "", V = z.get("side") === "researcher", H = V ? null : z.get("k"), U = V && z.has("sync");
async function W(e, t, n = {}, r = t?.plan?.version) {
	let a = await i.rpc("quick_date", {
		p_room: B,
		p_token: H,
		p_epoch: t?.epoch ?? null,
		p_version: r ?? null,
		p_action: e,
		p_data: n
	});
	if (a.error || !a.data) throw Error("sync");
	return a.data;
}
//#endregion
//#region src/ClickAdvance.tsx
function G({ label: n, busy: r, advance: i }) {
	let a = t(-Infinity);
	function o() {
		let e = performance.now();
		r || e - a.current < 350 || document.querySelector(".rp-panel, .profile-layer, dialog[open], .qd-end") || (a.current = e, i());
	}
	let s = t({
		x: 0,
		y: 0
	});
	return e(() => {
		function e(e) {
			s.current = {
				x: e.clientX,
				y: e.clientY
			};
		}
		function t(e) {
			e.defaultPrevented || e.button !== 0 || e.ctrlKey || e.metaKey || e.shiftKey || e.altKey || !(e.target instanceof Element) || e.target.closest("button, a, form, input, textarea, select, label, dialog, [role=dialog], .rp-panel, .modal-layer") || Math.hypot(e.clientX - s.current.x, e.clientY - s.current.y) > 8 || o();
		}
		return document.addEventListener("pointerdown", e), document.addEventListener("click", t), () => {
			document.removeEventListener("pointerdown", e), document.removeEventListener("click", t);
		};
	}), /* @__PURE__ */ l("button", {
		type: "button",
		className: "qd-next",
		disabled: r,
		onClick: o,
		children: [/* @__PURE__ */ c("span", { children: "画面をクリックして進む" }), /* @__PURE__ */ l("strong", {
			"aria-live": "polite",
			children: ["次は", n]
		})]
	});
}
//#endregion
//#region src/chime.ts
var K;
function q() {
	try {
		K ??= new AudioContext(), K.state === "suspended" && K.resume().catch(() => {});
	} catch {}
}
var J = "";
function Y(e) {
	if (J !== e) {
		J = e;
		try {
			if (sessionStorage.getItem("quick-chime") === e) return;
			sessionStorage.setItem("quick-chime", e);
		} catch {}
		try {
			let e = K;
			if (!e || e.state !== "running") return;
			let t = e.currentTime;
			for (let [n, r, i] of [[
				659.25,
				0,
				.09
			], [
				987.77,
				.11,
				.065
			]]) {
				let a = e.createOscillator(), o = e.createGain(), s = t + r;
				a.frequency.value = n, o.gain.setValueAtTime(0, s), o.gain.linearRampToValueAtTime(i, s + .018), o.gain.exponentialRampToValueAtTime(1e-4, s + .68), a.connect(o).connect(e.destination), a.start(s), a.stop(s + .7);
			}
		} catch {}
	}
}
//#endregion
//#region src/App.tsx
function X() {
	o(U ? d(B) : null, 3);
	let [a, s] = n(null), [u, f] = n(null);
	e(() => (document.addEventListener("pointerup", q), document.addEventListener("keydown", q), () => {
		document.removeEventListener("pointerup", q), document.removeEventListener("keydown", q);
	}), []);
	let [p, m] = n(""), [h, g] = n(!1), _ = t(null), v = t(null), y = t(null), b = t(0), x = t(0), S = a?.plan?.phase, C = a?.epoch, w = !!a?.messages?.length && (S === "suggested" || S === "day");
	e(() => {
		w && q();
	}, [w]);
	async function T(e, t, n) {
		let r = e !== "read";
		r && (x.current++, g(!0));
		try {
			let i = await W(e, r ? a : _.current, t, n);
			if (r && v.current?.send({
				type: "broadcast",
				event: "sync",
				payload: {}
			}), "reset" in i) return T("read"), !0;
			let o = _.current;
			return o && (i.epoch < o.epoch || i.epoch === o.epoch && ((i.plan?.version ?? 0) < (o.plan?.version ?? 0) || i.messages.length < o.messages.length)) ? !0 : (b.current = i.now - Date.now(), _.current = i, s(i), m((e) => r || e.startsWith("接続") ? "" : e), !0);
		} catch {
			return m(r ? "操作を反映できませんでした。最新の予定を確認してください。" : "接続を再試行しています…"), r && T("read"), !1;
		} finally {
			r && !--x.current && g(!1);
		}
	}
	if (e(() => {
		let e = i.channel("quick:" + B);
		v.current = e;
		let t = () => void T("read");
		e.on("broadcast", { event: "sync" }, t).subscribe(), t();
		let n = setInterval(t, 3e3);
		return window.addEventListener("focus", t), () => {
			clearInterval(n), window.removeEventListener("focus", t), i.removeChannel(e);
		};
	}, []), e(() => {
		if (!U || S !== "completed") return;
		let e = !0;
		async function t() {
			let { data: t, error: n } = await i.rpc("exp_interview_status", {
				p_room: B,
				p_epoch: C,
				p_key: null
			});
			!e || n || (t === "interview" && f(C), t === "completed" && location.replace("/admin/?results=" + d(B)));
		}
		t();
		let n = setInterval(t, 2e3);
		return () => {
			e = !1, clearInterval(n);
		};
	}, [C, S]), e(() => {
		if (V || S !== "notified" || a?.plan?.seen) return;
		let e = setInterval(() => {
			!document.hidden && y.current === C && !x.current && T("seen");
		}, 500);
		return () => clearInterval(e);
	}, [
		C,
		S,
		a?.plan?.seen
	]), !a?.ready) return /* @__PURE__ */ c("main", {
		className: "app-shell",
		children: p || "接続を待っています…"
	});
	if (U && S === "completed" && u === a.epoch) return /* @__PURE__ */ c(r, {
		room: B,
		epoch: a.epoch,
		gender: a.participantGender,
		reviewOnly: !0
	}, C);
	let { lines: E, next: O } = D(a.messages, a.participantGender, a.history ?? [], S), k = a.side === "researcher" && /* @__PURE__ */ c(L, {
		playing: !!O,
		messages: a.messages,
		busy: h,
		phase: S,
		seen: a.plan?.seen,
		run: T
	}, C);
	if (a.legacy || !a.plan) return /* @__PURE__ */ l("main", {
		className: "app-shell",
		children: [
			"以前の体験が残っています。研究者にお知らせください。",
			k,
			p
		]
	});
	if (a.side === "participant" && S === "completed" && H) return /* @__PURE__ */ c(r, {
		room: B,
		epoch: a.epoch,
		gender: a.participantGender,
		accessKey: H
	}, C);
	let A = R(a);
	A.messages.push(...E);
	let j = a.side === "researcher" && O && /* @__PURE__ */ c(G, {
		label: O.label,
		busy: h,
		advance: () => {
			x.current || C !== _.current?.epoch || a.plan?.version !== _.current?.plan?.version || T(O.action, O.action === "day" ? {
				start: "2026-12-20T13:00",
				count: a.messages.length,
				mode: "click"
			} : {});
		}
	}, C);
	return /* @__PURE__ */ l("main", {
		className: "app-shell",
		children: [/* @__PURE__ */ c("div", {
			className: "phone-stage",
			children: /* @__PURE__ */ c(I, {
				state: A,
				me: a.side,
				nowMs: () => Date.now() + b.current,
				actions: {
					send: (e, t) => T("chat", {
						body: e,
						id: t
					}),
					invite: (e, t) => T("invite", {
						body: e,
						id: t
					}),
					track: (e) => {
						e === "notification_shown" && (y.current = a.epoch, Y([
							B,
							a.epoch,
							a.side,
							A.endAt
						].join(":")));
					}
				},
				advance: j,
				notes: p && /* @__PURE__ */ c("button", {
					role: "alert",
					className: "conn-note",
					onClick: () => m(""),
					children: p
				}),
				exitNote: /* @__PURE__ */ c("p", {
					className: "qd-finish-note",
					children: "参加者の画面に質問票が表示されています。"
				})
			}, C)
		}), k]
	});
}
a(u.includes(B) && (V || H) ? /* @__PURE__ */ c(X, {}) : "実験用のリンクから開いてください。");
//#endregion
