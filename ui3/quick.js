import { useEffect as e, useRef as t, useState as n } from "/ui3/assets/index-CGcTZU8Z.js?v=bridge50";
import { Survey as r, db as i, mount as a, useSuiteWatch as o } from "/ui3/assets/index-CGcTZU8Z.js?v=bridge50";
import { Fragment as s, jsx as c, jsxs as l } from "/ui3/assets/index-CGcTZU8Z.js?v=bridge50";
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
		body: e,
		at: r.sentAt + 6e3 * (t + 1)
	}));
}
var E = 3e4, D = 3e4;
function O(e, t) {
	let n = t === "male" ? "participant" : "researcher";
	return [
		{
			side: n,
			body: "到着しました！今日はどんな服装ですか？"
		},
		{
			side: n === "participant" ? "researcher" : "participant",
			body: "白いコートを着ています。お店の入口にいます！"
		},
		{
			side: n,
			body: "見つけました！"
		}
	].map(({ body: t, side: n }, r) => ({
		id: "meeting-" + r,
		body: t,
		side: n,
		at: e + r * 6e3
	}));
}
var k = {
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
}, A = [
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
function j({ name: e, size: t = 20, stroke: n = 1.8 }) {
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
function M({ role: e, size: t }) {
	let n = k[e];
	return /* @__PURE__ */ c("div", {
		className: `avatar ${t === "small" ? "avatar-small" : t === "tiny" ? "avatar-tiny" : ""}`,
		"aria-label": `${n.name}のプロフィール画像`,
		children: /* @__PURE__ */ c("img", {
			src: n.img,
			alt: ""
		})
	});
}
function N(n, r) {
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
function P({ invite: r }) {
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
function F({ p: e, myRole: t, partnerRole: n }) {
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
							/* @__PURE__ */ c(M, {
								role: t,
								size: "small"
							}),
							/* @__PURE__ */ c(M, {
								role: n,
								size: "small"
							}),
							/* @__PURE__ */ c("i", { children: /* @__PURE__ */ c(j, {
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
							k[t].name,
							"さん・",
							k[n].name,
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
								children: /* @__PURE__ */ c(j, {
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
					children: /* @__PURE__ */ c(j, {
						name: "bell",
						size: 16,
						stroke: 2
					})
				}), /* @__PURE__ */ l("p", { children: [/* @__PURE__ */ c("b", { children: r }), "になると、お二人に同時に通知が届きます。"] })]
			})
		]
	});
}
function I({ p: e }) {
	return /* @__PURE__ */ c("div", {
		className: "system-message qd-day-label",
		children: /* @__PURE__ */ c("span", { children: v(e.date) })
	});
}
var L = "時間になりました！", R = "この後の予定は、お二人で決めましょう。";
function z() {
	return /* @__PURE__ */ c("div", {
		className: "qd-scene qd-end",
		role: "status",
		children: /* @__PURE__ */ l("div", {
			className: "qd-scene-inner",
			children: [
				/* @__PURE__ */ c("div", {
					className: "qd-scene-eyebrow",
					children: /* @__PURE__ */ c(j, {
						name: "bell",
						size: 22
					})
				}),
				/* @__PURE__ */ c("h2", {
					id: "end-title",
					children: L
				}),
				/* @__PURE__ */ c("p", { children: R })
			]
		})
	});
}
function ee({ refEl: e }) {
	return /* @__PURE__ */ l("div", {
		className: "qd-notice",
		ref: e,
		children: [/* @__PURE__ */ c("span", {
			className: "qd-notice-app",
			children: /* @__PURE__ */ c(j, {
				name: "bell",
				size: 16,
				stroke: 2
			})
		}), /* @__PURE__ */ l("div", { children: [/* @__PURE__ */ c("div", {
			className: "qd-notice-title",
			children: L
		}), /* @__PURE__ */ c("div", {
			className: "qd-notice-body",
			children: R
		})] })]
	});
}
function B({ state: r, me: i, nowMs: a, actions: o, notes: u, exitNote: d }) {
	let f = i === "participant" ? r.participantGender : r.participantGender === "male" ? "female" : "male", p = f === "male" ? "female" : "male", m = k[p], g = r.status === "not_started" || r.status === "in_progress", _ = r.ready, [v, b] = n(!1), [x, w] = n(!1), [T, E] = n(""), [D, O] = n([]), [L, R] = n(!1), [B, V] = n(!document.hidden), H = t(null), U = t(/* @__PURE__ */ new Set()), W = (e, t) => {
		let n = `${r.epoch}:${e}`;
		U.current.has(n) || (U.current.add(n), t());
	};
	e(() => {
		b(!1), w(!1), O([]), R(!1);
	}, [r.epoch]);
	let G = t(null), K = _ && g && !r.dayAt && !r.confirmedAt ? C(r.messages, i, f) : null;
	e(() => {
		!K || G.current === K || (G.current = K, E((e) => e || "いいですよ"));
	}, [K]), e(() => {
		if (!_ || v) return;
		let e = window.setTimeout(() => b(!0), r.proposals.length || r.messages.length ? 0 : 1400);
		return () => window.clearTimeout(e);
	}, [
		_,
		v,
		r.epoch
	]);
	let q = r.proposals.find((e) => e.id === r.confirmedId) ?? null, J = t(void 0);
	e(() => {
		let e = r.endAt, t = J.current === void 0 ? !!e && a() - e < 6e4 : !!e && J.current !== e;
		J.current = e ?? null, t && (w(!1), R(!0));
	}, [r.endAt]), e(() => {
		if (!L) return;
		W("notification_shown", () => o.track("notification_shown", { display: "fullscreen" }));
		let e, t = () => {
			clearTimeout(e), V(!document.hidden), document.hidden || (e = window.setTimeout(() => R(!1), 3e3));
		};
		return t(), document.addEventListener("visibilitychange", t), () => {
			clearTimeout(e), document.removeEventListener("visibilitychange", t);
		};
	}, [L]);
	let Y = (e) => {
		let t = q;
		return t && r.endAt && e >= r.endAt ? h(t.start + t.duration + Math.floor((e - r.endAt) / 6e4)) : t && r.dayAt && e >= r.dayAt ? h(Math.min(t.start + Math.floor((e - r.dayAt) / 6e4), t.start + t.duration - 1)) : y(e);
	}, X = r.startedAt ?? a(), Z = [];
	if (_) {
		A.forEach((e, t) => Z.push({
			k: "fixed",
			i: t,
			at: -3 + t
		})), g && v && !r.proposals.length && !S(r.messages) && Z.push({
			k: "suggest",
			at: 0
		}), r.dayAt && q && Z.push({
			k: "day",
			at: r.dayAt
		});
		let e = new Set(r.messages.map((e) => e.id));
		for (let t of [...r.messages, ...D.filter((t) => !e.has(t.id))]) Z.push({
			k: "msg",
			m: t,
			at: t.at
		});
		r.confirmedAt && q && Z.push({
			k: "confirm",
			at: r.confirmedAt
		}), r.endAt && q && Z.push({
			k: "notice",
			at: r.endAt
		}), Z.sort((e, t) => e.at - t.at);
	}
	e(() => {
		let e = H.current;
		e && e.scrollTo({
			top: e.scrollHeight,
			behavior: "smooth"
		});
	}, [
		Z.length,
		r.messages.length,
		v,
		r.proposals.map((e) => `${e.pAgreedAt}${e.rAgreedAt}`).join()
	]);
	let Q = N(_ && g, () => W("chat_shown", () => o.track("chat_shown"))), $ = N(!!r.endAt && !!q, () => W("notice_viewed", () => o.track("notification_shown", { display: "chat" })));
	async function te(e) {
		e?.preventDefault();
		let t = T.trim();
		if (!t || !g || !v) return;
		let n = crypto.randomUUID(), r = {
			id: n,
			side: i,
			body: t,
			at: a(),
			pending: !0
		};
		O((e) => [...e, r]), E("");
		let s = await o.send(t, n);
		O((e) => e.filter((e) => e.id !== n)), s || E((e) => e || t);
	}
	let ne = r.status === "completed", re = B && L && !!q && g, ie = _ && !g && !ne;
	return /* @__PURE__ */ l(s, { children: [/* @__PURE__ */ l("section", {
		className: "phone",
		"aria-label": "チャット画面",
		inert: re,
		children: [
			/* @__PURE__ */ c("header", {
				className: "chat-header",
				children: /* @__PURE__ */ c("button", {
					className: "profile profile-button",
					disabled: !_,
					onClick: () => {
						w(!0), o.track("profile_opened");
					},
					"aria-label": `${m.name}のプロフィールを見る`,
					children: _ && /* @__PURE__ */ l(s, { children: [/* @__PURE__ */ l("div", {
						className: "avatar-wrap",
						children: [/* @__PURE__ */ c(M, {
							role: p,
							size: "small"
						}), /* @__PURE__ */ c("span", { className: "online-dot" })]
					}), /* @__PURE__ */ c("div", { children: /* @__PURE__ */ c("div", {
						className: "profile-name",
						children: m.name
					}) })] })
				})
			}),
			/* @__PURE__ */ l("div", {
				className: "message-list",
				ref: H,
				children: [
					u,
					!_ && /* @__PURE__ */ l("div", {
						className: "standby",
						children: [/* @__PURE__ */ c("div", {
							className: "standby-title",
							children: "まもなく開始します"
						}), /* @__PURE__ */ c("p", { children: "準備が整うまで、この画面のままお待ちください。" })]
					}),
					_ && /* @__PURE__ */ c("div", {
						className: "day-label",
						ref: Q,
						children: "今日"
					}),
					Z.map((e) => {
						switch (e.k) {
							case "fixed": {
								let t = A[e.i], n = t.role === f;
								return /* @__PURE__ */ l("div", {
									className: `message-row ${n ? "mine" : ""}`,
									children: [!n && /* @__PURE__ */ c(M, {
										role: p,
										size: "small"
									}), /* @__PURE__ */ l("div", { children: [/* @__PURE__ */ c("div", {
										className: "bubble",
										children: t.text
									}), /* @__PURE__ */ c("div", {
										className: "message-time",
										children: y(X - t.ago * 6e4)
									})] })]
								}, `f${e.i}`);
							}
							case "suggest": return /* @__PURE__ */ c(P, { invite: o.invite }, r.epoch);
							case "msg": {
								let t = e.m.side === i;
								return /* @__PURE__ */ l("div", {
									className: `message-row ${t ? "mine" : ""} ${e.m.pending ? "pending" : ""}`,
									children: [!t && /* @__PURE__ */ c(M, {
										role: p,
										size: "small"
									}), /* @__PURE__ */ l("div", { children: [/* @__PURE__ */ c("div", {
										className: "bubble",
										children: e.m.body
									}), /* @__PURE__ */ c("div", {
										className: "message-time",
										children: e.m.pending ? "送信中" : Y(e.m.at)
									})] })]
								}, e.m.id);
							}
							case "confirm": return q && /* @__PURE__ */ c(F, {
								p: q,
								myRole: f,
								partnerRole: p
							}, "confirm");
							case "day": return q && /* @__PURE__ */ c(I, { p: q }, "day");
							case "notice": return q && /* @__PURE__ */ c(ee, { refEl: $ }, "notice");
						}
					}),
					ie && /* @__PURE__ */ c("div", {
						className: "system-message",
						children: /* @__PURE__ */ c("span", { children: "体験は終了しました。実験者の指示に従ってください。" })
					})
				]
			}),
			/* @__PURE__ */ l("form", {
				className: "composer",
				onSubmit: te,
				children: [/* @__PURE__ */ c("textarea", {
					value: T,
					onChange: (e) => E(e.target.value),
					onKeyDown: (e) => {
						e.key === "Enter" && !e.shiftKey && !e.nativeEvent.isComposing && e.keyCode !== 229 && (e.preventDefault(), te());
					},
					rows: 1,
					disabled: !_ || !g || !v,
					placeholder: "メッセージを書く",
					"aria-label": "メッセージ"
				}), /* @__PURE__ */ c("button", {
					className: "send-button",
					type: "submit",
					disabled: !T.trim() || !g || !v,
					"aria-label": "送信",
					children: /* @__PURE__ */ c(j, {
						name: "send",
						size: 19
					})
				})]
			}),
			x && /* @__PURE__ */ c("div", {
				className: "modal-layer profile-layer",
				onClick: () => {
					w(!1), o.track("profile_closed");
				},
				children: /* @__PURE__ */ l("div", {
					className: "invite-card profile-card",
					role: "dialog",
					"aria-modal": "true",
					"aria-label": `${m.name}のプロフィール`,
					onClick: (e) => e.stopPropagation(),
					children: [
						/* @__PURE__ */ c("button", {
							className: "modal-close",
							onClick: () => {
								w(!1), o.track("profile_closed");
							},
							"aria-label": "閉じる",
							children: /* @__PURE__ */ c(j, {
								name: "close",
								size: 20
							})
						}),
						/* @__PURE__ */ c(M, { role: p }),
						/* @__PURE__ */ l("dl", { children: [
							/* @__PURE__ */ c("dt", { children: "名前" }),
							/* @__PURE__ */ c("dd", { children: m.label }),
							/* @__PURE__ */ c("dt", { children: "趣味" }),
							/* @__PURE__ */ c("dd", { children: m.hobby }),
							/* @__PURE__ */ c("dt", { children: "自己紹介文" }),
							/* @__PURE__ */ c("dd", { children: m.bio })
						] })
					]
				})
			}),
			ne && /* @__PURE__ */ c("div", {
				className: "qd-finish",
				children: /* @__PURE__ */ l("div", {
					className: "qd-finish-card",
					children: [
						/* @__PURE__ */ c("span", {
							className: "qd-finish-icon",
							children: /* @__PURE__ */ c(j, {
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
	}), re && /* @__PURE__ */ c(z, {})] });
}
//#endregion
//#region src/ResearcherControls.tsx
function V({ playing: e, messages: r, phase: i, seen: a, busy: o, run: u }) {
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
					i === "suggested" && /* @__PURE__ */ c("p", { children: e ? "日程調整の会話後、自動で当日に進みます。" : h?.replied ? "チャットで合意を確認したら進んでください。" : "お誘いと相手の返信を待っています。" }),
					!e && (i === "confirmed" || i === "suggested" && h?.replied) && /* @__PURE__ */ c("button", {
						className: "rp-primary",
						disabled: o,
						onClick: async () => {
							await u("day", {
								start: "2026-12-20T13:00",
								count: r.length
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
function H(e) {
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
var U = new URLSearchParams(location.search), W = U.get("room") || "", G = U.get("side") === "researcher", K = G ? null : U.get("k"), q = G && U.has("sync");
async function J(e, t, n = {}, r = t?.plan?.version) {
	let a = await i.rpc("quick_date", {
		p_room: W,
		p_token: K,
		p_epoch: t?.epoch ?? null,
		p_version: r ?? null,
		p_action: e,
		p_data: n
	});
	if (a.error || !a.data) throw Error("sync");
	return a.data;
}
//#endregion
//#region src/chime.ts
var Y;
function X() {
	try {
		Y ??= new AudioContext(), Y.state === "suspended" && Y.resume().catch(() => {});
	} catch {}
}
var Z = "";
function Q(e) {
	if (Z !== e) {
		Z = e;
		try {
			if (sessionStorage.getItem("quick-chime") === e) return;
			sessionStorage.setItem("quick-chime", e);
		} catch {}
		try {
			let e = Y;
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
function $() {
	o(q ? d(W) : null, 3);
	let [a, s] = n(null), [u, f] = n(null);
	e(() => (document.addEventListener("pointerup", X), document.addEventListener("keydown", X), () => {
		document.removeEventListener("pointerup", X), document.removeEventListener("keydown", X);
	}), []);
	let [p, m] = n(""), [h, g] = n(!1), _ = t(null), v = t(null), y = t(null), b = t(0), x = t(0), S = a?.plan?.phase, C = a?.epoch;
	async function w(e, t, n) {
		let r = e !== "read";
		r && (x.current++, g(!0));
		try {
			let i = await J(e, r ? a : _.current, t, n);
			if (r && v.current?.send({
				type: "broadcast",
				event: "sync",
				payload: {}
			}), "reset" in i) return w("read"), !0;
			let o = _.current;
			return o && (i.epoch < o.epoch || i.epoch === o.epoch && ((i.plan?.version ?? 0) < (o.plan?.version ?? 0) || i.messages.length < o.messages.length)) ? !0 : (b.current = i.now - Date.now(), _.current = i, s(i), m((e) => r || e.startsWith("接続") ? "" : e), !0);
		} catch {
			return m(r ? "操作を反映できませんでした。最新の予定を確認してください。" : "接続を再試行しています…"), r && w("read"), !1;
		} finally {
			r && !--x.current && g(!1);
		}
	}
	e(() => {
		let e = i.channel("quick:" + W);
		v.current = e;
		let t = () => void w("read");
		e.on("broadcast", { event: "sync" }, t).subscribe(), t();
		let n = setInterval(t, 3e3);
		return window.addEventListener("focus", t), () => {
			clearInterval(n), window.removeEventListener("focus", t), i.removeChannel(e);
		};
	}, []), e(() => {
		if (!q || S !== "completed") return;
		let e = !0;
		async function t() {
			let { data: t, error: n } = await i.rpc("exp_interview_status", {
				p_room: W,
				p_epoch: C,
				p_key: null
			});
			!e || n || (t === "interview" && f(C), t === "completed" && location.replace("/admin/?results=" + d(W)));
		}
		t();
		let n = setInterval(t, 2e3);
		return () => {
			e = !1, clearInterval(n);
		};
	}, [C, S]), e(() => {
		if (G || S !== "notified" || a?.plan?.seen) return;
		let e = setInterval(() => {
			!document.hidden && y.current === C && !x.current && w("seen");
		}, 500);
		return () => clearInterval(e);
	}, [
		C,
		S,
		a?.plan?.seen
	]);
	let k = T(a?.messages ?? []), [, A] = n(0), j = Date.now() + b.current, M = a?.history?.find((e) => e.action === "day")?.at, N = a && M ? O(M, a.participantGender) : [], P = S === "suggested" ? k : S === "day" ? N : [], F = P.find((e) => e.at > j)?.at, I = P[P.length - 1], L = I ? I.at + (S === "day" ? D : E) : void 0;
	if (e(() => {
		if (a?.side !== "researcher" || !L) return;
		let e = !1;
		async function t() {
			let r = _.current;
			e || !r || r.epoch !== C || r.plan?.phase !== S || !(S === "day" ? await w("notify") : await w("day", {
				start: "2026-12-20T13:00",
				count: r.messages.length
			})) && !e && (n = window.setTimeout(t, 2e3));
		}
		let n = window.setTimeout(t, Math.max(0, L - Date.now() - b.current));
		return () => {
			e = !0, window.clearTimeout(n);
		};
	}, [
		L,
		C,
		S,
		a?.side
	]), e(() => {
		if (!F) return;
		let e = window.setTimeout(() => A((e) => e + 1), Math.max(0, F - Date.now() - b.current) + 10);
		return () => clearTimeout(e);
	}, [F, C]), !a?.ready) return /* @__PURE__ */ c("main", {
		className: "app-shell",
		children: p || "接続を待っています…"
	});
	if (q && S === "completed" && u === a.epoch) return /* @__PURE__ */ l("main", {
		className: "suite-survey",
		role: "status",
		children: [
			/* @__PURE__ */ c("h1", { children: "インタビュー中" }),
			/* @__PURE__ */ l("p", { children: [
				"参加者ID　",
				d(W),
				"　",
				a.participantGender === "male" ? "男性" : "女性"
			] }),
			/* @__PURE__ */ c("p", { children: "参加者の回答送信を待っています。送信が完了すると、自動的に回答状況画面に移動します。" }),
			p && /* @__PURE__ */ c("p", {
				role: "alert",
				children: p
			})
		]
	});
	let R = a.side === "researcher" && /* @__PURE__ */ c(V, {
		playing: S === "suggested" && k.length > 0,
		messages: a.messages,
		busy: h,
		phase: S,
		seen: a.plan?.seen,
		run: w
	}, C);
	if (a.legacy || !a.plan) return /* @__PURE__ */ l("main", {
		className: "app-shell",
		children: [
			"以前の体験が残っています。研究者にお知らせください。",
			R,
			p
		]
	});
	if (a.side === "participant" && S === "completed" && K) return /* @__PURE__ */ c(r, {
		room: W,
		epoch: a.epoch,
		gender: a.participantGender,
		accessKey: K
	}, C);
	let z = H(a);
	return z.messages.push(...N.filter((e) => e.at <= j && (!z.endAt || e.at < z.endAt))), z.messages.push(...k.filter((e) => e.at <= j && (!z.dayAt || e.at < z.dayAt))), /* @__PURE__ */ l("main", {
		className: "app-shell",
		children: [/* @__PURE__ */ c("div", {
			className: "phone-stage",
			children: /* @__PURE__ */ c(B, {
				state: z,
				me: a.side,
				nowMs: () => Date.now() + b.current,
				actions: {
					send: (e, t) => w("chat", {
						body: e,
						id: t
					}),
					invite: (e, t) => w("invite", {
						body: e,
						id: t
					}),
					track: (e) => {
						e === "notification_shown" && (y.current = a.epoch, Q([
							W,
							a.epoch,
							a.side,
							z.endAt
						].join(":")));
					}
				},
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
		}), R]
	});
}
a(u.includes(W) && (G || K) ? /* @__PURE__ */ c($, {}) : "実験用のリンクから開いてください。");
//#endregion
