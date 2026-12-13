import { useEffect as e, useRef as t, useState as n } from "/ui3/assets/index-CGcTZU8Z.js?v=bridge4";
import { Survey as r, db as i, mount as a, useSuiteWatch as o } from "/ui3/assets/index-CGcTZU8Z.js?v=bridge4";
import { Fragment as s, jsx as c, jsxs as l } from "/ui3/assets/index-CGcTZU8Z.js?v=bridge4";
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
}, v = (e) => `${e.getFullYear()}-${m(e.getMonth() + 1)}-${m(e.getDate())}`, y = (e) => {
	let t = _(e);
	return `${t.getMonth() + 1}月${t.getDate()}日（${p[t.getDay()]}）`;
}, b = (e) => {
	let t = _(e);
	return {
		month: t.getMonth() + 1,
		day: t.getDate(),
		wd: p[t.getDay()],
		dow: t.getDay()
	};
}, x = [];
function S(e = _((/* @__PURE__ */ new Date()).toLocaleDateString("sv-SE", { timeZone: "Asia/Tokyo" })), t = 14) {
	return x.length ? x : Array.from({ length: t }, (t, n) => v(new Date(e.getFullYear(), e.getMonth(), e.getDate() + 1 + n)));
}
var C = (e) => {
	let t = new Date(e);
	return `${t.getHours()}:${m(t.getMinutes())}`;
}, w = (e) => `今度、カフェで${e}時間だけでもお話ししませんか？`;
function T(e) {
	let t = e.findIndex((e) => e.body === w(1) || e.body === w(2));
	if (t < 0) return null;
	let n = e[t];
	return {
		hours: n.body === w(1) ? 1 : 2,
		replied: e.slice(t + 1).some((e) => e.side !== n.side)
	};
}
var E = {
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
}, D = [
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
function O({ name: e, size: t = 20, stroke: n = 1.8 }) {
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
function k({ role: e, size: t }) {
	let n = E[e];
	return /* @__PURE__ */ c("div", {
		className: `avatar ${t === "small" ? "avatar-small" : t === "tiny" ? "avatar-tiny" : ""}`,
		"aria-label": `${n.name}のプロフィール画像`,
		children: /* @__PURE__ */ c("img", {
			src: n.img,
			alt: ""
		})
	});
}
function A(n, r) {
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
function j({ invite: r }) {
	let [i, a] = n(), [o, s] = n(!1), u = t(null);
	e(() => {
		i && u.current?.scrollIntoView({ block: "nearest" });
	}, [i]);
	async function d() {
		if (!(!i || o)) {
			s(!0);
			try {
				await r(w(i), crypto.randomUUID());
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
				children: [/* @__PURE__ */ c("small", { children: "送信するメッセージ" }), w(i)]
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
function M({ p: e, myRole: t, partnerRole: n }) {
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
							/* @__PURE__ */ c(k, {
								role: t,
								size: "small"
							}),
							/* @__PURE__ */ c(k, {
								role: n,
								size: "small"
							}),
							/* @__PURE__ */ c("i", { children: /* @__PURE__ */ c(O, {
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
							E[t].name,
							"さん・",
							E[n].name,
							"さんが同意済み"
						]
					})
				]
			}),
			/* @__PURE__ */ l("div", {
				className: "qd-confirm-date",
				children: ["カフェ・", y(e.date)]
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
								children: /* @__PURE__ */ c(O, {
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
					children: /* @__PURE__ */ c(O, {
						name: "bell",
						size: 16,
						stroke: 2
					})
				}), /* @__PURE__ */ l("p", { children: [/* @__PURE__ */ c("b", { children: r }), "になると、お二人に同時に通知が届きます。"] })]
			})
		]
	});
}
function N({ p: e, partnerRole: t }) {
	return /* @__PURE__ */ l("div", {
		className: "qd-day",
		children: [/* @__PURE__ */ c("div", {
			className: "system-message qd-day-label",
			children: /* @__PURE__ */ c("span", { children: y(e.date) })
		}), /* @__PURE__ */ l("div", {
			className: "qd-day-card",
			children: [/* @__PURE__ */ c("span", {
				className: "qd-day-icon",
				children: /* @__PURE__ */ c(O, {
					name: "sun",
					size: 18
				})
			}), /* @__PURE__ */ l("div", { children: [/* @__PURE__ */ l("div", {
				className: "qd-day-title",
				children: [
					"今日は",
					E[t].name,
					"さんとのデートの日です"
				]
			}), /* @__PURE__ */ l("div", {
				className: "qd-day-meta",
				children: [
					h(e.start),
					"〜",
					h(e.start + e.duration),
					"（",
					g(e.duration),
					"）",
					/* @__PURE__ */ c("span", { children: "·" }),
					/* @__PURE__ */ c(O, {
						name: "bell",
						size: 12
					}),
					h(e.start + e.duration),
					"に通知"
				]
			})] })]
		})]
	});
}
function P({ p: t, partnerRole: r, onDone: i }) {
	let [a, o] = n(!1);
	e(() => {
		let e = window.setTimeout(() => o(!0), 2600), t = window.setTimeout(i, 3100);
		return () => {
			window.clearTimeout(e), window.clearTimeout(t);
		};
	}, []);
	let s = b(t.date);
	return /* @__PURE__ */ c("div", {
		className: `qd-scene ${a ? "out" : ""}`,
		onClick: () => {
			o(!0), window.setTimeout(i, 400);
		},
		children: /* @__PURE__ */ l("div", {
			className: "qd-scene-inner",
			children: [
				/* @__PURE__ */ l("div", {
					className: "qd-scene-eyebrow",
					children: [/* @__PURE__ */ c(O, {
						name: "sun",
						size: 15
					}), "デート当日"]
				}),
				/* @__PURE__ */ l("div", {
					className: "qd-scene-date",
					children: [
						/* @__PURE__ */ c("span", { children: s.month }),
						"月",
						/* @__PURE__ */ c("span", { children: s.day }),
						"日",
						/* @__PURE__ */ l("small", { children: [
							"（",
							s.wd,
							"）"
						] })
					]
				}),
				/* @__PURE__ */ l("div", {
					className: "qd-scene-who",
					children: [/* @__PURE__ */ c(k, {
						role: r,
						size: "small"
					}), /* @__PURE__ */ l("div", { children: [/* @__PURE__ */ l("div", {
						className: "qd-scene-name",
						children: [E[r].name, "さんとのQuick初デート"]
					}), /* @__PURE__ */ l("div", {
						className: "qd-scene-time",
						children: [
							h(t.start),
							"〜",
							h(t.start + t.duration)
						]
					})] })]
				})
			]
		})
	});
}
var F = "時間になりました！", I = "この後の予定は、お二人で決めましょう。";
function L({ time: e, onReturn: t }) {
	return /* @__PURE__ */ c("section", {
		className: "phone",
		"aria-labelledby": "end-title",
		children: /* @__PURE__ */ c("div", {
			className: "qd-scene qd-end",
			children: /* @__PURE__ */ l("div", {
				className: "qd-scene-inner",
				children: [
					/* @__PURE__ */ l("div", {
						className: "qd-scene-eyebrow",
						children: [/* @__PURE__ */ c(O, {
							name: "bell",
							size: 16
						}), "Quick初デート"]
					}),
					/* @__PURE__ */ c("div", {
						className: "qd-end-time",
						children: e
					}),
					/* @__PURE__ */ c("h2", {
						id: "end-title",
						children: F
					}),
					/* @__PURE__ */ c("p", { children: I }),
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
function R({ time: e, refEl: t }) {
	return /* @__PURE__ */ l("div", {
		className: "qd-notice",
		ref: t,
		children: [/* @__PURE__ */ c("span", {
			className: "qd-notice-app",
			children: /* @__PURE__ */ c(O, {
				name: "bell",
				size: 16,
				stroke: 2
			})
		}), /* @__PURE__ */ l("div", { children: [
			/* @__PURE__ */ l("div", {
				className: "qd-notice-meta",
				children: ["Quick初デート · ", e]
			}),
			/* @__PURE__ */ c("div", {
				className: "qd-notice-title",
				children: F
			}),
			/* @__PURE__ */ c("div", {
				className: "qd-notice-body",
				children: I
			})
		] })]
	});
}
function z({ state: r, me: i, nowMs: a, actions: o, notes: u, onEndByParticipant: d, exitNote: f }) {
	let p = i === "participant" ? r.participantGender : r.participantGender === "male" ? "female" : "male", m = p === "male" ? "female" : "male", g = E[m], _ = r.status === "not_started" || r.status === "in_progress", v = r.ready, [y, b] = n(!1), [x, S] = n(!1), [w, F] = n(""), [I, z] = n([]), [B, V] = n(!1), [H, U] = n(!1), W = t(null), G = t(null), K = t(/* @__PURE__ */ new Set()), q = (e, t) => {
		let n = `${r.epoch}:${e}`;
		K.current.has(n) || (K.current.add(n), t());
	};
	e(() => {
		b(!1), S(!1), z([]), V(!1), U(!1);
	}, [r.epoch]), e(() => {
		if (!v || y) return;
		let e = window.setTimeout(() => b(!0), r.proposals.length || r.messages.length ? 0 : 1400);
		return () => window.clearTimeout(e);
	}, [
		v,
		y,
		r.epoch
	]);
	let J = r.proposals.find((e) => e.id === r.confirmedId) ?? null, Y = t(void 0);
	e(() => {
		let e = r.dayAt, t = Y.current === void 0 ? !!e && a() - e < 15e3 : !!e && Y.current !== e;
		Y.current = e ?? null, t && J && !r.endAt ? (V(!0), q("day_shown", () => o.track("day_shown"))) : e && J && q("day_shown", () => o.track("day_shown", { replay: "no_animation" }));
	}, [r.dayAt, !!J]);
	let X = t(void 0);
	e(() => {
		let e = r.endAt, t = X.current === void 0 ? !!e && a() - e < 6e4 : !!e && X.current !== e;
		X.current = e ?? null, t && (V(!1), S(!1), U(!0));
	}, [r.endAt]), e(() => {
		H && q("notification_shown", () => o.track("notification_shown", { display: "fullscreen" }));
	}, [H]);
	let ee = (e) => {
		let t = J;
		return t && r.endAt && e >= r.endAt ? h(t.start + t.duration + Math.floor((e - r.endAt) / 6e4)) : t && r.dayAt && e >= r.dayAt ? h(Math.min(t.start + Math.floor((e - r.dayAt) / 6e4), t.start + t.duration - 1)) : C(e);
	}, te = r.startedAt ?? a(), Z = [];
	if (v) {
		D.forEach((e, t) => Z.push({
			k: "fixed",
			i: t,
			at: -3 + t
		})), _ && y && !r.proposals.length && !T(r.messages) && Z.push({
			k: "suggest",
			at: 0
		});
		let e = new Set(r.messages.map((e) => e.id));
		for (let t of [...r.messages, ...I.filter((t) => !e.has(t.id))]) Z.push({
			k: "msg",
			m: t,
			at: t.at
		});
		r.confirmedAt && J && Z.push({
			k: "confirm",
			at: r.confirmedAt
		}), r.dayAt && J && Z.push({
			k: "day",
			at: r.dayAt
		}), r.endAt && J && Z.push({
			k: "notice",
			at: r.endAt
		}), Z.sort((e, t) => e.at - t.at);
	}
	e(() => {
		let e = W.current;
		e && e.scrollTo({
			top: e.scrollHeight,
			behavior: "smooth"
		});
	}, [
		Z.length,
		r.messages.length,
		y,
		r.proposals.map((e) => `${e.pAgreedAt}${e.rAgreedAt}`).join()
	]);
	let ne = A(v && _, () => q("chat_shown", () => o.track("chat_shown"))), re = A(!!r.endAt && !!J, () => q("notice_viewed", () => o.track("notification_shown", { display: "chat" })));
	async function Q(e) {
		e?.preventDefault();
		let t = w.trim();
		if (!t || !_ || !y) return;
		let n = crypto.randomUUID(), r = {
			id: n,
			side: i,
			body: t,
			at: a(),
			pending: !0
		};
		z((e) => [...e, r]), F("");
		let s = await o.send(t, n);
		z((e) => e.filter((e) => e.id !== n)), s || F((e) => e || t);
	}
	let $ = r.status === "completed";
	if (H && J && _) return /* @__PURE__ */ c(L, {
		time: h(J.start + J.duration),
		onReturn: () => {
			U(!1), requestAnimationFrame(() => {
				G.current?.scrollIntoView({ block: "center" }), W.current?.parentElement?.querySelector("textarea")?.focus({ preventScroll: !0 });
			});
		}
	});
	let ie = v && !_ && !$;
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
						S(!0), o.track("profile_opened");
					},
					"aria-label": `${g.name}のプロフィールを見る`,
					children: v && /* @__PURE__ */ l(s, { children: [/* @__PURE__ */ l("div", {
						className: "avatar-wrap",
						children: [/* @__PURE__ */ c(k, {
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
				ref: W,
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
						ref: ne,
						children: "今日"
					}),
					Z.map((e) => {
						switch (e.k) {
							case "fixed": {
								let t = D[e.i], n = t.role === p;
								return /* @__PURE__ */ l("div", {
									className: `message-row ${n ? "mine" : ""}`,
									children: [!n && /* @__PURE__ */ c(k, {
										role: m,
										size: "small"
									}), /* @__PURE__ */ l("div", { children: [/* @__PURE__ */ c("div", {
										className: "bubble",
										children: t.text
									}), /* @__PURE__ */ c("div", {
										className: "message-time",
										children: C(te - t.ago * 6e4)
									})] })]
								}, `f${e.i}`);
							}
							case "suggest": return /* @__PURE__ */ c(j, { invite: o.invite }, r.epoch);
							case "msg": {
								let t = e.m.side === i;
								return /* @__PURE__ */ l("div", {
									className: `message-row ${t ? "mine" : ""} ${e.m.pending ? "pending" : ""}`,
									children: [!t && /* @__PURE__ */ c(k, {
										role: m,
										size: "small"
									}), /* @__PURE__ */ l("div", { children: [/* @__PURE__ */ c("div", {
										className: "bubble",
										children: e.m.body
									}), /* @__PURE__ */ c("div", {
										className: "message-time",
										children: e.m.pending ? "送信中" : ee(e.m.at)
									})] })]
								}, e.m.id);
							}
							case "confirm": return J && /* @__PURE__ */ c(M, {
								p: J,
								myRole: p,
								partnerRole: m
							}, "confirm");
							case "day": return J && /* @__PURE__ */ c(N, {
								p: J,
								partnerRole: m
							}, "day");
							case "notice": return J && /* @__PURE__ */ c(R, {
								time: h(J.start + J.duration),
								refEl: (e) => {
									G.current = e, re.current = e;
								}
							}, "notice");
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
				onSubmit: Q,
				children: [/* @__PURE__ */ c("textarea", {
					value: w,
					onChange: (e) => F(e.target.value),
					onKeyDown: (e) => {
						e.key === "Enter" && !e.shiftKey && !e.nativeEvent.isComposing && e.keyCode !== 229 && (e.preventDefault(), Q());
					},
					rows: 1,
					disabled: !v || !_ || !y,
					placeholder: "メッセージを書く",
					"aria-label": "メッセージ"
				}), /* @__PURE__ */ c("button", {
					className: "send-button",
					type: "submit",
					disabled: !w.trim() || !_ || !y,
					"aria-label": "送信",
					children: /* @__PURE__ */ c(O, {
						name: "send",
						size: 19
					})
				})]
			}),
			B && J && /* @__PURE__ */ c(P, {
				p: J,
				partnerRole: m,
				onDone: () => V(!1)
			}),
			x && /* @__PURE__ */ c("div", {
				className: "modal-layer profile-layer",
				onClick: () => {
					S(!1), o.track("profile_closed");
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
								S(!1), o.track("profile_closed");
							},
							"aria-label": "閉じる",
							children: /* @__PURE__ */ c(O, {
								name: "close",
								size: 20
							})
						}),
						/* @__PURE__ */ c(k, { role: m }),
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
							children: /* @__PURE__ */ c(O, {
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
function B({ messages: e, phase: t, seen: r, busy: i, run: a }) {
	let [o, u] = n(!1), d = T(e), [p, m] = n(""), [g, _] = n(""), [v, b] = n(0), x = v || d?.hours || 1, C = h(Number(g) + x * 60);
	async function w() {
		!d?.replied || !p || !g || i || confirm(`チャットで双方の合意を確認しましたか？\nカフェ・${y(p)} ${h(+g)}〜${C}（${x}時間）で確定します。`) && await a("confirm", {
			start: p + "T" + h(+g),
			hours: x,
			count: e.length
		}) && u(!1);
	}
	return /* @__PURE__ */ l(s, { children: [/* @__PURE__ */ c("button", {
		className: "rp-toggle",
		"aria-expanded": o,
		onClick: () => u(!o),
		children: "研究者用"
	}), o && /* @__PURE__ */ c("aside", {
		className: "rp-panel",
		children: /* @__PURE__ */ l("div", {
			className: "rp-form",
			children: [
				/* @__PURE__ */ c("div", {
					className: "rp-title",
					children: "UI③ 実験進行"
				}),
				t === "proposed" && /* @__PURE__ */ c("p", { children: "旧版の未確定の予定があります。実験を切り替える際に初期化してください。" }),
				t === "suggested" && (d?.replied ? /* @__PURE__ */ l(s, { children: [
					/* @__PURE__ */ c("p", { children: "チャットで双方が合意した予定を入力してください。" }),
					/* @__PURE__ */ l("label", { children: ["日付", /* @__PURE__ */ l("select", {
						value: p,
						onChange: (e) => m(e.target.value),
						children: [/* @__PURE__ */ c("option", {
							value: "",
							children: "選択してください"
						}), S().map((e) => /* @__PURE__ */ c("option", {
							value: e,
							children: y(e)
						}, e))]
					})] }),
					/* @__PURE__ */ l("label", { children: ["開始時刻", /* @__PURE__ */ l("select", {
						value: g,
						onChange: (e) => _(e.target.value),
						children: [/* @__PURE__ */ c("option", {
							value: "",
							children: "選択してください"
						}), f.map((e) => /* @__PURE__ */ c("option", {
							value: e,
							children: h(e)
						}, e))]
					})] }),
					/* @__PURE__ */ l("label", { children: ["滞在時間", /* @__PURE__ */ l("select", {
						value: x,
						onChange: (e) => b(+e.target.value),
						children: [/* @__PURE__ */ c("option", {
							value: "1",
							children: "1時間"
						}), /* @__PURE__ */ c("option", {
							value: "2",
							children: "2時間"
						})]
					})] }),
					g && /* @__PURE__ */ l("p", { children: ["カフェ・終了予定 ", C] }),
					/* @__PURE__ */ c("button", {
						className: "rp-primary",
						disabled: i || !p || !g,
						onClick: w,
						children: "予定を確定する"
					})
				] }) : /* @__PURE__ */ c("p", { children: "カフェへのお誘いと相手の返信を待っています。" })),
				/* @__PURE__ */ c("button", {
					className: "rp-primary",
					disabled: i || t !== "confirmed",
					onClick: () => a("day"),
					children: "デート当日に進む"
				}),
				/* @__PURE__ */ c("button", {
					className: "rp-primary",
					disabled: i || t !== "day",
					onClick: () => {
						u(!1), a("notify");
					},
					children: "終了時刻まで進める"
				}),
				/* @__PURE__ */ c("button", {
					className: "rp-primary",
					disabled: i || t !== "notified" || !r,
					onClick: () => {
						confirm("体験を終了し、質問票に進みますか？") && a("finish");
					},
					children: "体験を終了する"
				}),
				t === "notified" && !r && /* @__PURE__ */ c("p", { children: "参加者側の通知表示を待っています。" }),
				/* @__PURE__ */ c("button", {
					className: "rp-danger",
					disabled: i,
					onClick: () => {
						confirm("UI③のみ初期化しますか？ 過去の実験記録は残ります。") && a("reset");
					},
					children: "UI③を初期化"
				})
			]
		})
	})] });
}
//#endregion
//#region src/quickDateAdapter.ts
function V(e) {
	let t = [], n;
	for (let { action: r, side: i, at: a, plan: o } of e.history) if (r === "propose" || r === "confirm") {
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
		confirmedId: i?.plan.proposal ?? null,
		dayAt: r("day"),
		endAt: r("notify"),
		endedAt: r("finish") ?? r("interrupt")
	};
}
//#endregion
//#region src/quickDateApi.ts
var H = new URLSearchParams(location.search), U = H.get("room") || "", W = H.get("side") === "researcher", G = W ? null : H.get("k"), K = W && H.has("sync");
async function q(e, t, n = {}, r = t?.plan?.version) {
	let a = await i.rpc("quick_date", {
		p_room: U,
		p_token: G,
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
function J() {
	o(K ? d(U) : null, 3);
	let [a, s] = n(null), [u, f] = n(""), [p, m] = n(!1), h = t(null), g = t(null), _ = t(null), v = t(0), y = t(0), b = a?.plan?.phase, x = a?.epoch;
	async function S(e, t, n) {
		let r = e !== "read";
		r && (y.current++, m(!0));
		try {
			let i = await q(e, r ? a : h.current, t, n);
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
	if (e(() => {
		let e = i.channel("quick:" + U);
		g.current = e;
		let t = () => void S("read");
		e.on("broadcast", { event: "sync" }, t).subscribe(), t();
		let n = setInterval(t, 3e3);
		return window.addEventListener("focus", t), () => {
			clearInterval(n), window.removeEventListener("focus", t), i.removeChannel(e);
		};
	}, []), e(() => {
		if (!K || b !== "completed") return;
		let e = !0, t = setInterval(async () => {
			let { data: t } = await i.rpc("exp_suite_questionnaire_export", { p_room: U });
			e && t?.some((e) => Number(e.epoch) === x) && location.replace("/admin/?results=" + d(U));
		}, 2e3);
		return () => {
			e = !1, clearInterval(t);
		};
	}, [x, b]), e(() => {
		if (W || b !== "notified" || a?.plan?.seen) return;
		let e = setInterval(() => {
			!document.hidden && _.current === x && !y.current && S("seen");
		}, 500);
		return () => clearInterval(e);
	}, [
		x,
		b,
		a?.plan?.seen
	]), !a?.ready) return /* @__PURE__ */ c("main", {
		className: "app-shell",
		children: u || "接続を待っています…"
	});
	let C = a.side === "researcher" && /* @__PURE__ */ c(B, {
		messages: a.messages,
		busy: p,
		phase: b,
		seen: a.plan?.seen,
		run: S
	}, x);
	return a.legacy || !a.plan ? /* @__PURE__ */ l("main", {
		className: "app-shell",
		children: [
			"以前の体験が残っています。研究者にお知らせください。",
			C,
			u
		]
	}) : a.side === "participant" && b === "completed" && G ? /* @__PURE__ */ c(r, {
		room: U,
		epoch: a.epoch,
		gender: a.participantGender,
		accessKey: G
	}, x) : /* @__PURE__ */ l("main", {
		className: "app-shell",
		children: [/* @__PURE__ */ c("div", {
			className: "phone-stage",
			children: /* @__PURE__ */ c(z, {
				state: V(a),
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
		}), C]
	});
}
a(u.includes(U) && (W || G) ? /* @__PURE__ */ c(J, {}) : "実験用のリンクから開いてください。");
//#endregion
