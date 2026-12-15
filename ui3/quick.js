import { useEffect as e, useRef as t, useState as n } from "/ui3/assets/index-CGcTZU8Z.js?v=bridge41-required1";
import { Survey as r, db as i, mount as a, useSuiteWatch as o } from "/ui3/assets/index-CGcTZU8Z.js?v=bridge41-required1";
import { Fragment as s, jsx as c, jsxs as l } from "/ui3/assets/index-CGcTZU8Z.js?v=bridge41-required1";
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
		at: r.sentAt + 1600 * (t + 1)
	}));
}
var E = 1e4, D = 1e4;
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
		at: e + r * 2e3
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
function z({ time: e, onReturn: t }) {
	return /* @__PURE__ */ c("section", {
		className: "phone",
		"aria-labelledby": "end-title",
		children: /* @__PURE__ */ c("div", {
			className: "qd-scene qd-end",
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
					/* @__PURE__ */ c("div", {
						className: "qd-end-time",
						children: e
					}),
					/* @__PURE__ */ c("h2", {
						id: "end-title",
						children: L
					}),
					/* @__PURE__ */ c("p", { children: R }),
					/* @__PURE__ */ c("button", {
						autoFocus: !0,
						className: "qd-primary",
						onClick: t,
						children: "チャットに戻る"
					})
				]
			})
		})
	});
}
function B({ time: e, refEl: t }) {
	return /* @__PURE__ */ l("div", {
		className: "qd-notice",
		ref: t,
		children: [/* @__PURE__ */ c("span", {
			className: "qd-notice-app",
			children: /* @__PURE__ */ c(j, {
				name: "bell",
				size: 16,
				stroke: 2
			})
		}), /* @__PURE__ */ l("div", { children: [
			/* @__PURE__ */ c("div", {
				className: "qd-notice-meta",
				children: e
			}),
			/* @__PURE__ */ c("div", {
				className: "qd-notice-title",
				children: L
			}),
			/* @__PURE__ */ c("div", {
				className: "qd-notice-body",
				children: R
			})
		] })]
	});
}
function V({ state: r, me: i, nowMs: a, actions: o, notes: u, onEndByParticipant: d, exitNote: f }) {
	let p = i === "participant" ? r.participantGender : r.participantGender === "male" ? "female" : "male", m = p === "male" ? "female" : "male", g = k[m], _ = r.status === "not_started" || r.status === "in_progress", v = r.ready, [b, x] = n(!1), [w, T] = n(!1), [E, D] = n(""), [O, L] = n([]), [R, V] = n(!1), H = t(null), U = t(null), W = t(/* @__PURE__ */ new Set()), G = (e, t) => {
		let n = `${r.epoch}:${e}`;
		W.current.has(n) || (W.current.add(n), t());
	};
	e(() => {
		x(!1), T(!1), L([]), V(!1);
	}, [r.epoch]);
	let K = t(null), q = v && _ && !r.dayAt && !r.confirmedAt ? C(r.messages, i, p) : null;
	e(() => {
		!q || K.current === q || (K.current = q, D((e) => e || "いいですよ"));
	}, [q]), e(() => {
		if (!v || b) return;
		let e = window.setTimeout(() => x(!0), r.proposals.length || r.messages.length ? 0 : 1400);
		return () => window.clearTimeout(e);
	}, [
		v,
		b,
		r.epoch
	]);
	let J = r.proposals.find((e) => e.id === r.confirmedId) ?? null, Y = t(void 0);
	e(() => {
		let e = r.endAt, t = Y.current === void 0 ? !!e && a() - e < 6e4 : !!e && Y.current !== e;
		Y.current = e ?? null, t && (T(!1), V(!0));
	}, [r.endAt]), e(() => {
		R && G("notification_shown", () => o.track("notification_shown", { display: "fullscreen" }));
	}, [R]);
	let X = (e) => {
		let t = J;
		return t && r.endAt && e >= r.endAt ? h(t.start + t.duration + Math.floor((e - r.endAt) / 6e4)) : t && r.dayAt && e >= r.dayAt ? h(Math.min(t.start + Math.floor((e - r.dayAt) / 6e4), t.start + t.duration - 1)) : y(e);
	}, ee = r.startedAt ?? a(), Z = [];
	if (v) {
		A.forEach((e, t) => Z.push({
			k: "fixed",
			i: t,
			at: -3 + t
		})), _ && b && !r.proposals.length && !S(r.messages) && Z.push({
			k: "suggest",
			at: 0
		}), r.dayAt && J && Z.push({
			k: "day",
			at: r.dayAt
		});
		let e = new Set(r.messages.map((e) => e.id));
		for (let t of [...r.messages, ...O.filter((t) => !e.has(t.id))]) Z.push({
			k: "msg",
			m: t,
			at: t.at
		});
		r.confirmedAt && J && Z.push({
			k: "confirm",
			at: r.confirmedAt
		}), r.endAt && J && Z.push({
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
		b,
		r.proposals.map((e) => `${e.pAgreedAt}${e.rAgreedAt}`).join()
	]);
	let te = N(v && _, () => G("chat_shown", () => o.track("chat_shown"))), ne = N(!!r.endAt && !!J, () => G("notice_viewed", () => o.track("notification_shown", { display: "chat" })));
	async function Q(e) {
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
		L((e) => [...e, r]), D("");
		let s = await o.send(t, n);
		L((e) => e.filter((e) => e.id !== n)), s || D((e) => e || t);
	}
	let $ = r.status === "completed";
	if (R && J && _) return /* @__PURE__ */ c(z, {
		time: h(J.start + J.duration),
		onReturn: () => {
			V(!1), requestAnimationFrame(() => {
				U.current?.scrollIntoView({ block: "center" }), H.current?.parentElement?.querySelector("textarea")?.focus({ preventScroll: !0 });
			});
		}
	});
	let re = v && !_ && !$;
	return /* @__PURE__ */ l("section", {
		className: "phone",
		"aria-label": "チャット画面",
		children: [
			/* @__PURE__ */ l("header", {
				className: `chat-header ${d ? "with-action" : ""}`,
				children: [/* @__PURE__ */ c("button", {
					className: "profile profile-button",
					disabled: !v,
					onClick: () => {
						T(!0), o.track("profile_opened");
					},
					"aria-label": `${g.name}のプロフィールを見る`,
					children: v && /* @__PURE__ */ l(s, { children: [/* @__PURE__ */ l("div", {
						className: "avatar-wrap",
						children: [/* @__PURE__ */ c(M, {
							role: m,
							size: "small"
						}), /* @__PURE__ */ c("span", { className: "online-dot" })]
					}), /* @__PURE__ */ c("div", { children: /* @__PURE__ */ c("div", {
						className: "profile-name",
						children: g.name
					}) })] })
				}), d && v && _ && /* @__PURE__ */ c("button", {
					className: "end-link",
					onClick: d,
					children: "体験を中断"
				})]
			}),
			/* @__PURE__ */ l("div", {
				className: "message-list",
				ref: H,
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
						ref: te,
						children: "今日"
					}),
					Z.map((e) => {
						switch (e.k) {
							case "fixed": {
								let t = A[e.i], n = t.role === p;
								return /* @__PURE__ */ l("div", {
									className: `message-row ${n ? "mine" : ""}`,
									children: [!n && /* @__PURE__ */ c(M, {
										role: m,
										size: "small"
									}), /* @__PURE__ */ l("div", { children: [/* @__PURE__ */ c("div", {
										className: "bubble",
										children: t.text
									}), /* @__PURE__ */ c("div", {
										className: "message-time",
										children: y(ee - t.ago * 6e4)
									})] })]
								}, `f${e.i}`);
							}
							case "suggest": return /* @__PURE__ */ c(P, { invite: o.invite }, r.epoch);
							case "msg": {
								let t = e.m.side === i;
								return /* @__PURE__ */ l("div", {
									className: `message-row ${t ? "mine" : ""} ${e.m.pending ? "pending" : ""}`,
									children: [!t && /* @__PURE__ */ c(M, {
										role: m,
										size: "small"
									}), /* @__PURE__ */ l("div", { children: [/* @__PURE__ */ c("div", {
										className: "bubble",
										children: e.m.body
									}), /* @__PURE__ */ c("div", {
										className: "message-time",
										children: e.m.pending ? "送信中" : X(e.m.at)
									})] })]
								}, e.m.id);
							}
							case "confirm": return J && /* @__PURE__ */ c(F, {
								p: J,
								myRole: p,
								partnerRole: m
							}, "confirm");
							case "day": return J && /* @__PURE__ */ c(I, { p: J }, "day");
							case "notice": return J && /* @__PURE__ */ c(B, {
								time: h(J.start + J.duration),
								refEl: (e) => {
									U.current = e, ne.current = e;
								}
							}, "notice");
						}
					}),
					re && /* @__PURE__ */ c("div", {
						className: "system-message",
						children: /* @__PURE__ */ c("span", { children: "体験は終了しました。実験者の指示に従ってください。" })
					})
				]
			}),
			/* @__PURE__ */ l("form", {
				className: "composer",
				onSubmit: Q,
				children: [/* @__PURE__ */ c("textarea", {
					value: E,
					onChange: (e) => D(e.target.value),
					onKeyDown: (e) => {
						e.key === "Enter" && !e.shiftKey && !e.nativeEvent.isComposing && e.keyCode !== 229 && (e.preventDefault(), Q());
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
					children: /* @__PURE__ */ c(j, {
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
							children: /* @__PURE__ */ c(j, {
								name: "close",
								size: 20
							})
						}),
						/* @__PURE__ */ c(M, { role: m }),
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
			$ && /* @__PURE__ */ c("div", {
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
						f
					]
				})
			})
		]
	});
}
//#endregion
//#region src/ResearcherControls.tsx
function H({ playing: e, messages: t, phase: r, seen: i, busy: a, run: o }) {
	let [u, d] = n(!1), f = S(t);
	return /* @__PURE__ */ l(s, { children: [/* @__PURE__ */ c("button", {
		className: "rp-toggle",
		"aria-expanded": u,
		onClick: () => d(!u),
		children: "研究者用"
	}), u && /* @__PURE__ */ c("aside", {
		className: "rp-panel",
		children: /* @__PURE__ */ l("div", {
			className: "rp-form",
			children: [
				/* @__PURE__ */ c("div", {
					className: "rp-title",
					children: "UI③ 実験進行"
				}),
				r === "proposed" && /* @__PURE__ */ c("p", { children: "旧版の未確定の予定があります。実験を切り替える際に初期化してください。" }),
				r === "suggested" && /* @__PURE__ */ c("p", { children: e ? "日程調整の会話後、自動で当日に進みます。" : f?.replied ? "チャットで合意を確認したら進んでください。" : "お誘いと相手の返信を待っています。" }),
				!e && (r === "confirmed" || r === "suggested" && f?.replied) && /* @__PURE__ */ c("button", {
					className: "rp-primary",
					disabled: a,
					onClick: async () => {
						await o("day", {
							start: "2026-12-20T13:00",
							count: t.length
						}) && d(!1);
					},
					children: "デート当日に進む"
				}),
				/* @__PURE__ */ c("button", {
					className: "rp-primary",
					disabled: a || r !== "notified" || !i,
					onClick: () => {
						confirm("体験を終了し、質問票に進みますか？") && o("finish");
					},
					children: "体験を終了する"
				}),
				r === "notified" && !i && /* @__PURE__ */ c("p", { children: "参加者側の通知表示を待っています。" }),
				r === "notified" && i && /* @__PURE__ */ c("p", { children: "通知の表示から約7秒後に質問票へ進みます。切り替わらない場合は「体験を終了する」を押してください。" }),
				/* @__PURE__ */ c("button", {
					className: "rp-danger",
					disabled: a,
					onClick: () => {
						confirm("UI③のみ初期化しますか？ 過去の実験記録は残ります。") && o("reset");
					},
					children: "UI③を初期化"
				})
			]
		})
	})] });
}
//#endregion
//#region src/quickDateAdapter.ts
function U(e) {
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
var W = new URLSearchParams(location.search), G = W.get("room") || "", K = W.get("side") === "researcher", q = K ? null : W.get("k"), J = K && W.has("sync");
async function Y(e, t, n = {}, r = t?.plan?.version) {
	let a = await i.rpc("quick_date", {
		p_room: G,
		p_token: q,
		p_epoch: t?.epoch ?? null,
		p_version: r ?? null,
		p_action: e,
		p_data: n
	});
	if (a.error || !a.data) throw Error("sync");
	return a.data;
}
//#endregion
//#region src/App.tsx
function X() {
	o(J ? d(G) : null, 3);
	let [a, s] = n(null), [u, f] = n(""), [p, m] = n(!1), h = t(null), g = t(null), _ = t(null), v = t(0), y = t(0), b = a?.plan?.phase, x = a?.epoch;
	async function S(e, t, n) {
		let r = e !== "read";
		r && (y.current++, m(!0));
		try {
			let i = await Y(e, r ? a : h.current, t, n);
			if (r && g.current?.send({
				type: "broadcast",
				event: "sync",
				payload: {}
			}), "reset" in i) return S("read"), !0;
			let o = h.current;
			return o && (i.epoch < o.epoch || i.epoch === o.epoch && ((i.plan?.version ?? 0) < (o.plan?.version ?? 0) || i.messages.length < o.messages.length)) ? !0 : (v.current = i.now - Date.now(), h.current = i, s(i), f((e) => r || e.startsWith("接続") ? "" : e), !0);
		} catch {
			return f(r ? "操作を反映できませんでした。最新の予定を確認してください。" : "接続を再試行しています…"), r && S("read"), !1;
		} finally {
			r && !--y.current && m(!1);
		}
	}
	e(() => {
		let e = i.channel("quick:" + G);
		g.current = e;
		let t = () => void S("read");
		e.on("broadcast", { event: "sync" }, t).subscribe(), t();
		let n = setInterval(t, 3e3);
		return window.addEventListener("focus", t), () => {
			clearInterval(n), window.removeEventListener("focus", t), i.removeChannel(e);
		};
	}, []), e(() => {
		if (!J || b !== "completed") return;
		let e = !0, t = setInterval(async () => {
			let { data: t } = await i.rpc("exp_suite_questionnaire_export", { p_room: G });
			e && t?.some((e) => Number(e.epoch) === x) && location.replace("/admin/?results=" + d(G));
		}, 2e3);
		return () => {
			e = !1, clearInterval(t);
		};
	}, [x, b]), e(() => {
		if (K || b !== "notified" || a?.plan?.seen) return;
		let e = setInterval(() => {
			!document.hidden && _.current === x && !y.current && S("seen");
		}, 500);
		return () => clearInterval(e);
	}, [
		x,
		b,
		a?.plan?.seen
	]), e(() => {
		if (!K || b !== "notified" || !a?.plan?.seen) return;
		let e = window.setTimeout(() => {
			let e = h.current;
			e?.epoch === x && e?.plan?.phase === "notified" && e.plan.seen && !y.current && S("finish");
		}, 7e3);
		return () => clearTimeout(e);
	}, [
		x,
		b,
		a?.plan?.seen
	]);
	let C = T(a?.messages ?? []), [, w] = n(0), k = Date.now() + v.current, A = a?.history?.find((e) => e.action === "day")?.at, j = a && A ? O(A, a.participantGender) : [], M = b === "suggested" ? C : b === "day" ? j : [], N = M.find((e) => e.at > k)?.at, P = M[M.length - 1], F = P ? P.at + (b === "day" ? D : E) : void 0;
	if (e(() => {
		if (a?.side !== "researcher" || !F) return;
		let e = !1;
		async function t() {
			let r = h.current;
			e || !r || r.epoch !== x || r.plan?.phase !== b || !(b === "day" ? await S("notify") : await S("day", {
				start: "2026-12-20T13:00",
				count: r.messages.length
			})) && !e && (n = window.setTimeout(t, 2e3));
		}
		let n = window.setTimeout(t, Math.max(0, F - Date.now() - v.current));
		return () => {
			e = !0, window.clearTimeout(n);
		};
	}, [
		F,
		x,
		b,
		a?.side
	]), e(() => {
		if (!N) return;
		let e = window.setTimeout(() => w((e) => e + 1), Math.max(0, N - Date.now() - v.current) + 10);
		return () => clearTimeout(e);
	}, [N, x]), !a?.ready) return /* @__PURE__ */ c("main", {
		className: "app-shell",
		children: u || "接続を待っています…"
	});
	let I = a.side === "researcher" && /* @__PURE__ */ c(H, {
		playing: b === "suggested" && C.length > 0,
		messages: a.messages,
		busy: p,
		phase: b,
		seen: a.plan?.seen,
		run: S
	}, x);
	if (a.legacy || !a.plan) return /* @__PURE__ */ l("main", {
		className: "app-shell",
		children: [
			"以前の体験が残っています。研究者にお知らせください。",
			I,
			u
		]
	});
	if (a.side === "participant" && b === "completed" && q) return /* @__PURE__ */ c(r, {
		room: G,
		epoch: a.epoch,
		gender: a.participantGender,
		accessKey: q
	}, x);
	let L = U(a);
	return L.messages.push(...j.filter((e) => e.at <= k && (!L.endAt || e.at < L.endAt))), L.messages.push(...C.filter((e) => e.at <= k && (!L.dayAt || e.at < L.dayAt))), /* @__PURE__ */ l("main", {
		className: "app-shell",
		children: [/* @__PURE__ */ c("div", {
			className: "phone-stage",
			children: /* @__PURE__ */ c(V, {
				state: L,
				me: a.side,
				nowMs: () => Date.now() + v.current,
				actions: {
					send: (e, t) => S("chat", {
						body: e,
						id: t
					}),
					invite: (e, t) => S("invite", {
						body: e,
						id: t
					}),
					track: (e) => {
						e === "notification_shown" && (_.current = a.epoch);
					}
				},
				notes: u && /* @__PURE__ */ c("button", {
					role: "alert",
					className: "conn-note",
					onClick: () => f(""),
					children: u
				}),
				onEndByParticipant: a.side === "participant" ? () => {
					confirm("体験を中断しますか？ この回は再開できません。") && S("interrupt");
				} : void 0,
				exitNote: /* @__PURE__ */ c("p", {
					className: "qd-finish-note",
					children: "参加者の画面に質問票が表示されています。"
				})
			}, x)
		}), I]
	});
}
a(u.includes(G) && (K || q) ? /* @__PURE__ */ c(X, {}) : "実験用のリンクから開いてください。");
//#endregion
