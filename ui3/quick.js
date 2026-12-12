import { useEffect as e, useMemo as t, useRef as n, useState as r } from "/ui3/assets/index-CGcTZU8Z.js?v=bridge2";
import { Survey as i, db as a, mount as o, useSuiteWatch as s } from "/ui3/assets/index-CGcTZU8Z.js?v=bridge2";
import { Fragment as c, jsx as l, jsxs as u } from "/ui3/assets/index-CGcTZU8Z.js?v=bridge2";
//#region src/experiment.ts
var d = Array.from({ length: 10 }, (e, t) => `ui3-p${String(t + 1).padStart(2, "0")}`), f = (e) => e.replace("ui3-", "").toUpperCase(), p = Array.from({ length: 23 }, (e, t) => 600 + t * 30), m = [
	{
		label: "昼",
		times: p.filter((e) => e < 840)
	},
	{
		label: "午後",
		times: p.filter((e) => e >= 840 && e < 1080)
	},
	{
		label: "夜",
		times: p.filter((e) => e >= 1080)
	}
], h = [
	"日",
	"月",
	"火",
	"水",
	"木",
	"金",
	"土"
], g = (e) => String(e).padStart(2, "0"), _ = (e) => `${Math.floor(e / 60) % 24}:${g(e % 60)}`, v = (e) => `${e / 60}時間`, y = (e) => {
	let [t, n, r] = e.split("-").map(Number);
	return new Date(t, n - 1, r);
}, b = (e) => `${e.getFullYear()}-${g(e.getMonth() + 1)}-${g(e.getDate())}`, x = (e) => {
	let t = y(e);
	return `${t.getMonth() + 1}月${t.getDate()}日（${h[t.getDay()]}）`;
}, S = (e) => {
	let t = y(e);
	return {
		month: t.getMonth() + 1,
		day: t.getDate(),
		wd: h[t.getDay()],
		dow: t.getDay()
	};
}, C = [];
function w(e = y((/* @__PURE__ */ new Date()).toLocaleDateString("sv-SE", { timeZone: "Asia/Tokyo" })), t = 14) {
	return C.length ? C : Array.from({ length: t }, (t, n) => b(new Date(e.getFullYear(), e.getMonth(), e.getDate() + 1 + n)));
}
var T = (e) => {
	let t = new Date(e);
	return `${t.getHours()}:${g(t.getMinutes())}`;
}, E = (e) => e.find((e) => e.supersededAt === null) ?? null, D = {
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
}, O = [
	{
		role: "male",
		text: "今度よかったら会いませんか？",
		ago: 9
	},
	{
		role: "female",
		text: "いいですね！ぜひ😊",
		ago: 7
	},
	{
		role: "male",
		text: "日程どうしましょうか？",
		ago: 6
	}
];
function k({ name: e, size: t = 20, stroke: n = 1.8 }) {
	return /* @__PURE__ */ l("svg", {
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
			close: /* @__PURE__ */ l("path", { d: "m7 7 10 10M17 7 7 17" }),
			send: /* @__PURE__ */ u(c, { children: [/* @__PURE__ */ l("path", { d: "m22 2-7 20-4-9-9-4Z" }), /* @__PURE__ */ l("path", { d: "M22 2 11 13" })] }),
			clock: /* @__PURE__ */ u(c, { children: [/* @__PURE__ */ l("circle", {
				cx: "12",
				cy: "12",
				r: "8.5"
			}), /* @__PURE__ */ l("path", { d: "M12 7.5V12l3 2" })] }),
			check: /* @__PURE__ */ l("path", { d: "m5 12.5 4.5 4.5L19 7.5" }),
			calendar: /* @__PURE__ */ u(c, { children: [/* @__PURE__ */ l("rect", {
				x: "3.5",
				y: "5",
				width: "17",
				height: "15",
				rx: "3"
			}), /* @__PURE__ */ l("path", { d: "M3.5 10h17M8 3v4M16 3v4" })] }),
			bell: /* @__PURE__ */ u(c, { children: [/* @__PURE__ */ l("path", { d: "M6 16V11a6 6 0 0 1 12 0v5l1.5 2h-15Z" }), /* @__PURE__ */ l("path", { d: "M10 20.5a2.2 2.2 0 0 0 4 0" })] }),
			users: /* @__PURE__ */ u(c, { children: [
				/* @__PURE__ */ l("circle", {
					cx: "9",
					cy: "8.5",
					r: "3.2"
				}),
				/* @__PURE__ */ l("path", { d: "M3.5 19a5.5 5.5 0 0 1 11 0" }),
				/* @__PURE__ */ l("path", { d: "M15.5 5.6a3.2 3.2 0 0 1 0 5.8M17.5 14.2A5.5 5.5 0 0 1 20.5 19" })
			] }),
			arrow: /* @__PURE__ */ l("path", { d: "M5 12h13M13 7l5 5-5 5" }),
			repeat: /* @__PURE__ */ u(c, { children: [
				/* @__PURE__ */ l("path", { d: "M4 11a7 7 0 0 1 12-4.9L18 8" }),
				/* @__PURE__ */ l("path", { d: "M18 3.5V8h-4.5" }),
				/* @__PURE__ */ l("path", { d: "M20 13a7 7 0 0 1-12 4.9L6 16" }),
				/* @__PURE__ */ l("path", { d: "M6 20.5V16h4.5" })
			] }),
			sun: /* @__PURE__ */ u(c, { children: [/* @__PURE__ */ l("circle", {
				cx: "12",
				cy: "12",
				r: "4"
			}), /* @__PURE__ */ l("path", { d: "M12 2.5v2M12 19.5v2M4.6 4.6 6 6M18 18l1.4 1.4M2.5 12h2M19.5 12h2M4.6 19.4 6 18M18 6l1.4-1.4" })] }),
			spark: /* @__PURE__ */ l("path", { d: "M12 3.5 13.7 9 19 10.5 13.7 12 12 17.5 10.3 12 5 10.5 10.3 9Z" })
		}[e]
	});
}
function A({ role: e, size: t }) {
	let n = D[e];
	return /* @__PURE__ */ l("div", {
		className: `avatar ${t === "small" ? "avatar-small" : t === "tiny" ? "avatar-tiny" : ""}`,
		"aria-label": `${n.name}のプロフィール画像`,
		children: /* @__PURE__ */ l("img", {
			src: n.img,
			alt: ""
		})
	});
}
function j(t, r) {
	let i = n(null), a = n(r);
	return a.current = r, e(() => {
		let e = i.current;
		if (!t || !e) return;
		let n = new IntersectionObserver((e) => {
			e.some((e) => e.isIntersecting && e.intersectionRatio > .4) && (n.disconnect(), a.current());
		}, { threshold: [.4, 1] });
		return n.observe(e), () => n.disconnect();
	}, [t]), i;
}
var M = () => `${Date.now().toString(36)}${Math.random().toString(36).slice(2, 10)}`;
function N({ state: e, onPropose: t, disabled: n, onShown: r }) {
	return /* @__PURE__ */ u("div", {
		className: "qd-suggest",
		ref: j(!0, r),
		children: [
			/* @__PURE__ */ u("div", {
				className: "qd-brand",
				children: [
					/* @__PURE__ */ l("span", {
						className: "qd-mark",
						children: /* @__PURE__ */ l(k, {
							name: "clock",
							size: 14,
							stroke: 2
						})
					}),
					"Quick初デート",
					/* @__PURE__ */ l("span", {
						className: "qd-new",
						children: "NEW"
					})
				]
			}),
			/* @__PURE__ */ u("h3", {
				className: "qd-suggest-title",
				children: [
					"1〜2時間の初デートを",
					/* @__PURE__ */ l("br", {}),
					"しませんか？"
				]
			}),
			/* @__PURE__ */ u("div", {
				className: "qd-illust",
				"aria-hidden": "true",
				children: [
					/* @__PURE__ */ l("span", { className: "qd-illust-dot" }),
					/* @__PURE__ */ l("span", {
						className: "qd-illust-bar",
						children: /* @__PURE__ */ l("em", { children: "1〜2時間" })
					}),
					/* @__PURE__ */ l("span", {
						className: "qd-illust-bell",
						children: /* @__PURE__ */ l(k, {
							name: "bell",
							size: 13,
							stroke: 2
						})
					})
				]
			}),
			/* @__PURE__ */ u("ul", {
				className: "qd-points",
				children: [
					/* @__PURE__ */ u("li", { children: [/* @__PURE__ */ l("span", { children: /* @__PURE__ */ l(k, {
						name: "calendar",
						size: 16
					}) }), "日時と滞在時間を事前に決める"] }),
					/* @__PURE__ */ u("li", { children: [/* @__PURE__ */ l("span", { children: /* @__PURE__ */ l(k, {
						name: "users",
						size: 16
					}) }), "お二人が同意すると予定が確定"] }),
					/* @__PURE__ */ u("li", { children: [/* @__PURE__ */ l("span", { children: /* @__PURE__ */ l(k, {
						name: "bell",
						size: 16
					}) }), "終了時刻にお二人へ同時に通知"] })
				]
			}),
			e === "open" ? /* @__PURE__ */ u("button", {
				className: "qd-primary",
				onClick: t,
				disabled: n,
				children: [/* @__PURE__ */ l(k, {
					name: "calendar",
					size: 17
				}), "日時を提案する"]
			}) : /* @__PURE__ */ u("div", {
				className: "qd-suggest-done",
				children: [/* @__PURE__ */ l(k, {
					name: "check",
					size: 15,
					stroke: 2.2
				}), e === "proposed" ? "日時の提案があります" : "予定が決まりました"]
			})
		]
	});
}
function P({ preset: e, partnerName: n, onSubmit: i, onClose: a, onShown: o }) {
	let [s, d] = r(e?.date ?? null), [f, p] = r(e?.start ?? null), [h, g] = r(e?.duration ?? null), [y, b] = r(!1), [C, T] = r(""), [E, D] = r(!1), O = j(!0, o), A = t(() => {
		let t = w();
		return e && !t.includes(e.date) ? [e.date, ...t] : t;
	}, []), M = f !== null && h ? f + h : null, N = !!s && f !== null && !!h, P = !!e && e.date === s && e.start === f && e.duration === h, F = () => {
		y || (D(!0), window.setTimeout(a, 200));
	};
	async function ee() {
		if (!N || y) return;
		b(!0), T("");
		let e = await i({
			date: s,
			start: f,
			duration: h
		});
		b(!1), e ? T(e) : (D(!0), window.setTimeout(a, 200));
	}
	return /* @__PURE__ */ l("div", {
		className: `qd-layer ${E ? "closing" : ""}`,
		onClick: F,
		children: /* @__PURE__ */ u("div", {
			className: "qd-sheet",
			ref: O,
			role: "dialog",
			"aria-modal": "true",
			"aria-label": "日時を提案",
			onClick: (e) => e.stopPropagation(),
			children: [
				/* @__PURE__ */ l("div", { className: "qd-grip" }),
				/* @__PURE__ */ u("div", {
					className: "qd-sheet-head",
					children: [/* @__PURE__ */ l("div", {
						className: "qd-sheet-title",
						children: e ? "別の日時を提案" : "日時を提案"
					}), /* @__PURE__ */ l("button", {
						className: "qd-icon-btn",
						onClick: F,
						"aria-label": "閉じる",
						children: /* @__PURE__ */ l(k, {
							name: "close",
							size: 18
						})
					})]
				}),
				/* @__PURE__ */ u("div", {
					className: `qd-preview ${N ? "complete" : ""}`,
					"aria-live": "polite",
					children: [
						/* @__PURE__ */ l("div", {
							className: "qd-preview-date",
							children: s ? x(s) : "日付を選んでください"
						}),
						/* @__PURE__ */ u("div", {
							className: "qd-preview-time",
							children: [
								/* @__PURE__ */ l("span", {
									className: f === null ? "ph" : "",
									children: f === null ? "--:--" : _(f)
								}),
								/* @__PURE__ */ l("span", {
									className: "qd-preview-line",
									children: /* @__PURE__ */ l("i", { style: { width: h ? `${h / 120 * 100}%` : "0%" } })
								}),
								/* @__PURE__ */ l("span", {
									className: `qd-preview-end ${M ? "pop" : "ph"}`,
									children: M ? _(M) : "--:--"
								}, M ?? "x")
							]
						}),
						/* @__PURE__ */ l("div", {
							className: "qd-preview-meta",
							children: h ? /* @__PURE__ */ u(c, { children: [
								/* @__PURE__ */ l(k, {
									name: "clock",
									size: 13
								}),
								"滞在時間 ",
								v(h)
							] }) : "開始時刻と滞在時間を選ぶと終了時刻が決まります"
						})
					]
				}),
				/* @__PURE__ */ u("div", {
					className: "qd-sheet-body",
					children: [
						/* @__PURE__ */ u("section", {
							className: "qd-field",
							children: [/* @__PURE__ */ l("h4", { children: "日付" }), /* @__PURE__ */ l("div", {
								className: "qd-dates",
								role: "radiogroup",
								"aria-label": "日付",
								children: A.map((e, t) => {
									let n = S(e), r = t === 0 || n.day === 1;
									return /* @__PURE__ */ u("button", {
										role: "radio",
										"aria-checked": s === e,
										"aria-label": x(e),
										className: `qd-date ${s === e ? "on" : ""} ${n.dow === 0 || n.dow === 6 ? "weekend" : ""}`,
										onClick: () => d(e),
										children: [
											/* @__PURE__ */ l("span", {
												className: "qd-date-month",
												children: r ? `${n.month}月` : ""
											}),
											/* @__PURE__ */ l("span", {
												className: "qd-date-wd",
												children: n.wd
											}),
											/* @__PURE__ */ l("span", {
												className: "qd-date-day",
												children: n.day
											})
										]
									}, e);
								})
							})]
						}),
						/* @__PURE__ */ u("section", {
							className: "qd-field",
							children: [/* @__PURE__ */ l("h4", { children: "開始時刻" }), /* @__PURE__ */ l("div", {
								className: "qd-times",
								role: "radiogroup",
								"aria-label": "開始時刻",
								children: m.map((e) => /* @__PURE__ */ u("div", {
									className: "qd-time-group",
									children: [/* @__PURE__ */ l("span", {
										className: "qd-time-label",
										children: e.label
									}), /* @__PURE__ */ l("div", {
										className: "qd-time-grid",
										children: e.times.map((e) => /* @__PURE__ */ l("button", {
											role: "radio",
											"aria-checked": f === e,
											className: `qd-time ${f === e ? "on" : ""}`,
											onClick: () => p(e),
											children: _(e)
										}, e))
									})]
								}, e.label))
							})]
						}),
						/* @__PURE__ */ u("section", {
							className: "qd-field",
							children: [/* @__PURE__ */ l("h4", { children: "滞在時間" }), /* @__PURE__ */ l("div", {
								className: "qd-durations",
								role: "radiogroup",
								"aria-label": "滞在時間",
								children: [60, 120].map((e) => /* @__PURE__ */ u("button", {
									role: "radio",
									"aria-checked": h === e,
									className: `qd-duration ${h === e ? "on" : ""}`,
									onClick: () => g(e),
									children: [
										/* @__PURE__ */ l("span", {
											className: "qd-duration-main",
											children: v(e)
										}),
										/* @__PURE__ */ l("span", {
											className: "qd-duration-sub",
											children: f === null ? `${e}分` : `${_(f)}〜${_(f + e)}`
										}),
										/* @__PURE__ */ l("span", { className: "qd-radio" })
									]
								}, e))
							})]
						})
					]
				}),
				/* @__PURE__ */ u("div", {
					className: "qd-sheet-foot",
					children: [
						C && /* @__PURE__ */ l("div", {
							className: "form-warn",
							children: C
						}),
						/* @__PURE__ */ u("p", {
							className: "qd-foot-note",
							children: [n, "さんにも表示され、お二人が同意すると予定が決まります。"]
						}),
						/* @__PURE__ */ u("div", {
							className: "qd-foot-actions",
							children: [/* @__PURE__ */ l("button", {
								className: "qd-ghost",
								onClick: F,
								disabled: y,
								children: "キャンセル"
							}), /* @__PURE__ */ l("button", {
								className: "qd-primary",
								onClick: ee,
								disabled: !N || y || P,
								children: y ? "送信しています…" : "この内容で提案する"
							})]
						})
					]
				})
			]
		})
	});
}
function F({ p: e, me: t, myRole: n, partnerRole: i, confirmed: a, canAct: o, onAgree: s, onCounter: d }) {
	let [f, p] = r(!1), [m, h] = r(""), g = e.by === t, y = D[i].name, b = !!(t === "participant" ? e.pAgreedAt : e.rAgreedAt), S = !!(t === "participant" ? e.rAgreedAt : e.pAgreedAt), C = `${_(e.start)}〜${_(e.start + e.duration)}`;
	if (e.supersededAt !== null) return /* @__PURE__ */ l("div", {
		className: `qd-prop-row ${g ? "mine" : ""}`,
		children: /* @__PURE__ */ u("div", {
			className: "qd-prop-old",
			children: [
				/* @__PURE__ */ l(k, {
					name: "calendar",
					size: 14
				}),
				/* @__PURE__ */ u("span", {
					className: "qd-old-text",
					children: [
						x(e.date),
						" ",
						C
					]
				}),
				/* @__PURE__ */ l("span", {
					className: "qd-old-tag",
					children: "変更済み"
				})
			]
		})
	});
	if (a) return /* @__PURE__ */ l("div", {
		className: `qd-prop-row ${g ? "mine" : ""}`,
		children: /* @__PURE__ */ u("div", {
			className: "qd-prop-old agreed",
			children: [
				/* @__PURE__ */ l(k, {
					name: "check",
					size: 14,
					stroke: 2.2
				}),
				/* @__PURE__ */ u("span", {
					className: "qd-old-text",
					children: [
						x(e.date),
						" ",
						C
					]
				}),
				/* @__PURE__ */ l("span", {
					className: "qd-old-tag",
					children: "お二人が同意"
				})
			]
		})
	});
	let w = b ? "me" : S ? "partner" : "none";
	async function T() {
		p(!0), h("");
		let e = await s();
		p(!1), e && h(e);
	}
	return /* @__PURE__ */ u("div", {
		className: `qd-prop-row ${g ? "mine" : ""}`,
		children: [!g && /* @__PURE__ */ l(A, {
			role: i,
			size: "small"
		}), /* @__PURE__ */ u("div", {
			className: `qd-prop state-${w}`,
			children: [
				/* @__PURE__ */ u("div", {
					className: "qd-prop-label",
					children: [/* @__PURE__ */ l(k, {
						name: "calendar",
						size: 14
					}), g ? "あなたが日時を提案しました" : `${y}さんから日時の提案`]
				}),
				/* @__PURE__ */ l("div", {
					className: "qd-prop-date",
					children: x(e.date)
				}),
				/* @__PURE__ */ u("div", {
					className: "qd-prop-time",
					children: [
						/* @__PURE__ */ l("span", { children: _(e.start) }),
						/* @__PURE__ */ l("span", {
							className: "qd-prop-dash",
							children: "〜"
						}),
						/* @__PURE__ */ l("span", { children: _(e.start + e.duration) }),
						/* @__PURE__ */ l("span", {
							className: "qd-chip",
							children: v(e.duration)
						})
					]
				}),
				/* @__PURE__ */ u("div", {
					className: "qd-consent",
					children: [/* @__PURE__ */ u("div", {
						className: "qd-consent-avatars",
						children: [/* @__PURE__ */ u("span", {
							className: `qd-ca ${b ? "ok" : ""}`,
							children: [/* @__PURE__ */ l(A, {
								role: n,
								size: "tiny"
							}), b && /* @__PURE__ */ l("i", { children: /* @__PURE__ */ l(k, {
								name: "check",
								size: 9,
								stroke: 3
							}) })]
						}), /* @__PURE__ */ u("span", {
							className: `qd-ca ${S ? "ok" : ""}`,
							children: [/* @__PURE__ */ l(A, {
								role: i,
								size: "tiny"
							}), S && /* @__PURE__ */ l("i", { children: /* @__PURE__ */ l(k, {
								name: "check",
								size: 9,
								stroke: 3
							}) })]
						})]
					}), /* @__PURE__ */ u("div", {
						className: "qd-consent-text",
						children: [
							w === "none" && "お二人が同意すると予定が決まります",
							w === "me" && /* @__PURE__ */ u(c, { children: [
								y,
								"さんの同意を待っています",
								/* @__PURE__ */ u("span", {
									className: "typing-dots",
									children: [
										/* @__PURE__ */ l("i", {}),
										/* @__PURE__ */ l("i", {}),
										/* @__PURE__ */ l("i", {})
									]
								})
							] }),
							w === "partner" && /* @__PURE__ */ u(c, { children: [
								/* @__PURE__ */ u("b", { children: [y, "さんが同意しました"] }),
								/* @__PURE__ */ l("br", {}),
								"あなたが同意すると予定が決まります"
							] })
						]
					})]
				}),
				o && /* @__PURE__ */ u("div", {
					className: "qd-prop-actions",
					children: [
						m && /* @__PURE__ */ l("div", {
							className: "form-warn",
							children: m
						}),
						b ? /* @__PURE__ */ u("div", {
							className: "qd-agreed-pill",
							children: [/* @__PURE__ */ l(k, {
								name: "check",
								size: 14,
								stroke: 2.4
							}), "同意しました"]
						}) : /* @__PURE__ */ u("button", {
							className: "qd-primary small",
							onClick: T,
							disabled: f,
							children: [/* @__PURE__ */ l(k, {
								name: "check",
								size: 16,
								stroke: 2.2
							}), f ? "送信しています…" : "この予定に同意する"]
						}),
						/* @__PURE__ */ u("button", {
							className: "qd-text-btn",
							onClick: d,
							disabled: f,
							children: [/* @__PURE__ */ l(k, {
								name: "repeat",
								size: 14
							}), "別の日時を提案する"]
						})
					]
				})
			]
		})]
	});
}
function ee({ p: e, myRole: t, partnerRole: n }) {
	let r = _(e.start + e.duration);
	return /* @__PURE__ */ u("div", {
		className: "qd-confirm",
		role: "status",
		children: [
			/* @__PURE__ */ u("div", {
				className: "qd-confirm-head",
				children: [
					/* @__PURE__ */ u("div", {
						className: "qd-pair",
						children: [
							/* @__PURE__ */ l(A, {
								role: t,
								size: "small"
							}),
							/* @__PURE__ */ l(A, {
								role: n,
								size: "small"
							}),
							/* @__PURE__ */ l("i", { children: /* @__PURE__ */ l(k, {
								name: "check",
								size: 11,
								stroke: 3
							}) })
						]
					}),
					/* @__PURE__ */ l("div", {
						className: "qd-confirm-title",
						children: "デートの予定が決まりました"
					}),
					/* @__PURE__ */ u("div", {
						className: "qd-confirm-sub",
						children: [
							D[t].name,
							"さん・",
							D[n].name,
							"さんが同意済み"
						]
					})
				]
			}),
			/* @__PURE__ */ l("div", {
				className: "qd-confirm-date",
				children: x(e.date)
			}),
			/* @__PURE__ */ u("div", {
				className: "qd-tl",
				children: [
					/* @__PURE__ */ u("div", {
						className: "qd-tl-pt",
						children: [/* @__PURE__ */ l("span", {
							className: "qd-tl-time",
							children: _(e.start)
						}), /* @__PURE__ */ l("span", {
							className: "qd-tl-cap",
							children: "開始"
						})]
					}),
					/* @__PURE__ */ u("div", {
						className: "qd-tl-track",
						children: [
							/* @__PURE__ */ l("span", { className: "qd-tl-start" }),
							/* @__PURE__ */ l("span", {
								className: "qd-tl-bar",
								children: /* @__PURE__ */ l("em", { children: v(e.duration) })
							}),
							/* @__PURE__ */ l("span", {
								className: "qd-tl-end",
								children: /* @__PURE__ */ l(k, {
									name: "bell",
									size: 14,
									stroke: 2
								})
							})
						]
					}),
					/* @__PURE__ */ u("div", {
						className: "qd-tl-pt end",
						children: [/* @__PURE__ */ l("span", {
							className: "qd-tl-time",
							children: r
						}), /* @__PURE__ */ l("span", {
							className: "qd-tl-cap",
							children: "終了"
						})]
					})
				]
			}),
			/* @__PURE__ */ u("div", {
				className: "qd-notice-row",
				children: [/* @__PURE__ */ l("span", {
					className: "qd-notice-icon",
					children: /* @__PURE__ */ l(k, {
						name: "bell",
						size: 16,
						stroke: 2
					})
				}), /* @__PURE__ */ u("p", { children: [/* @__PURE__ */ l("b", { children: r }), "になると、お二人に同時に通知が届きます。"] })]
			})
		]
	});
}
function te({ p: e, partnerRole: t }) {
	return /* @__PURE__ */ u("div", {
		className: "qd-day",
		children: [/* @__PURE__ */ l("div", {
			className: "system-message qd-day-label",
			children: /* @__PURE__ */ l("span", { children: x(e.date) })
		}), /* @__PURE__ */ u("div", {
			className: "qd-day-card",
			children: [/* @__PURE__ */ l("span", {
				className: "qd-day-icon",
				children: /* @__PURE__ */ l(k, {
					name: "sun",
					size: 18
				})
			}), /* @__PURE__ */ u("div", { children: [/* @__PURE__ */ u("div", {
				className: "qd-day-title",
				children: [
					"今日は",
					D[t].name,
					"さんとのデートの日です"
				]
			}), /* @__PURE__ */ u("div", {
				className: "qd-day-meta",
				children: [
					_(e.start),
					"〜",
					_(e.start + e.duration),
					"（",
					v(e.duration),
					"）",
					/* @__PURE__ */ l("span", { children: "·" }),
					/* @__PURE__ */ l(k, {
						name: "bell",
						size: 12
					}),
					_(e.start + e.duration),
					"に通知"
				]
			})] })]
		})]
	});
}
function ne({ p: t, partnerRole: n, onDone: i }) {
	let [a, o] = r(!1);
	e(() => {
		let e = window.setTimeout(() => o(!0), 2600), t = window.setTimeout(i, 3100);
		return () => {
			window.clearTimeout(e), window.clearTimeout(t);
		};
	}, []);
	let s = S(t.date);
	return /* @__PURE__ */ l("div", {
		className: `qd-scene ${a ? "out" : ""}`,
		onClick: () => {
			o(!0), window.setTimeout(i, 400);
		},
		children: /* @__PURE__ */ u("div", {
			className: "qd-scene-inner",
			children: [
				/* @__PURE__ */ u("div", {
					className: "qd-scene-eyebrow",
					children: [/* @__PURE__ */ l(k, {
						name: "sun",
						size: 15
					}), "デート当日"]
				}),
				/* @__PURE__ */ u("div", {
					className: "qd-scene-date",
					children: [
						/* @__PURE__ */ l("span", { children: s.month }),
						"月",
						/* @__PURE__ */ l("span", { children: s.day }),
						"日",
						/* @__PURE__ */ u("small", { children: [
							"（",
							s.wd,
							"）"
						] })
					]
				}),
				/* @__PURE__ */ u("div", {
					className: "qd-scene-who",
					children: [/* @__PURE__ */ l(A, {
						role: n,
						size: "small"
					}), /* @__PURE__ */ u("div", { children: [/* @__PURE__ */ u("div", {
						className: "qd-scene-name",
						children: [D[n].name, "さんとのQuick初デート"]
					}), /* @__PURE__ */ u("div", {
						className: "qd-scene-time",
						children: [
							_(t.start),
							"〜",
							_(t.start + t.duration)
						]
					})] })]
				})
			]
		})
	});
}
var I = "時間になりました！", L = "この後の予定は、お二人で決めましょう。";
function re({ time: t, onClose: n, onOpen: i }) {
	let [a, o] = r(!1), s = () => {
		o(!0), window.setTimeout(n, 320);
	};
	return e(() => {
		let e = window.setTimeout(s, 9e3);
		return () => window.clearTimeout(e);
	}, []), /* @__PURE__ */ u("div", {
		className: `qd-banner ${a ? "out" : ""}`,
		role: "status",
		"aria-live": "polite",
		children: [/* @__PURE__ */ u("button", {
			className: "qd-banner-main",
			onClick: () => {
				i(), s();
			},
			children: [/* @__PURE__ */ l("span", {
				className: "qd-banner-app",
				children: /* @__PURE__ */ l(k, {
					name: "clock",
					size: 17,
					stroke: 2
				})
			}), /* @__PURE__ */ u("span", {
				className: "qd-banner-text",
				children: [
					/* @__PURE__ */ u("span", {
						className: "qd-banner-meta",
						children: ["Quick初デート", /* @__PURE__ */ l("span", { children: t })]
					}),
					/* @__PURE__ */ l("span", {
						className: "qd-banner-title",
						children: I
					}),
					/* @__PURE__ */ l("span", {
						className: "qd-banner-body",
						children: L
					})
				]
			})]
		}), /* @__PURE__ */ l("button", {
			className: "qd-banner-x",
			onClick: s,
			"aria-label": "通知を閉じる",
			children: /* @__PURE__ */ l(k, {
				name: "close",
				size: 14
			})
		})]
	});
}
function ie({ time: e, refEl: t }) {
	return /* @__PURE__ */ u("div", {
		className: "qd-notice",
		ref: t,
		children: [/* @__PURE__ */ l("span", {
			className: "qd-notice-app",
			children: /* @__PURE__ */ l(k, {
				name: "bell",
				size: 16,
				stroke: 2
			})
		}), /* @__PURE__ */ u("div", { children: [
			/* @__PURE__ */ u("div", {
				className: "qd-notice-meta",
				children: ["Quick初デート · ", e]
			}),
			/* @__PURE__ */ l("div", {
				className: "qd-notice-title",
				children: I
			}),
			/* @__PURE__ */ l("div", {
				className: "qd-notice-body",
				children: L
			})
		] })]
	});
}
function R({ state: t, me: i, nowMs: a, actions: o, notes: s, onEndByParticipant: d, exitNote: f }) {
	let p = i === "participant" ? t.participantGender : t.participantGender === "male" ? "female" : "male", m = p === "male" ? "female" : "male", h = D[m], g = t.status === "not_started" || t.status === "in_progress", v = t.ready, [y, b] = r(!1), [x, S] = r(null), [C, w] = r(!1), [I, L] = r(""), [R, z] = r([]), [B, V] = r(!1), [H, U] = r(!1), W = n(null), G = n(null), K = n(/* @__PURE__ */ new Set()), q = (e, n) => {
		let r = `${t.epoch}:${e}`;
		K.current.has(r) || (K.current.add(r), n());
	};
	e(() => {
		b(!1), S(null), w(!1), z([]), V(!1), U(!1);
	}, [t.epoch]), e(() => {
		if (!v || y) return;
		let e = window.setTimeout(() => b(!0), t.proposals.length || t.messages.length ? 0 : 1400);
		return () => window.clearTimeout(e);
	}, [
		v,
		y,
		t.epoch
	]);
	let J = t.proposals.find((e) => e.id === t.confirmedId) ?? null, Y = E(t.proposals);
	e(() => {
		S(null);
	}, [Y?.id, t.confirmedId]);
	let X = g && y && !t.confirmedAt && !t.dayAt, Z = n(void 0);
	e(() => {
		let e = t.dayAt, n = Z.current === void 0 ? !!e && a() - e < 15e3 : !!e && Z.current !== e;
		Z.current = e ?? null, n && J && !t.endAt ? (V(!0), q("day_shown", () => o.track("day_shown"))) : e && J && q("day_shown", () => o.track("day_shown", { replay: "no_animation" }));
	}, [t.dayAt, !!J]);
	let Q = n(void 0);
	e(() => {
		let e = t.endAt, n = Q.current === void 0 ? !!e && a() - e < 6e4 : !!e && Q.current !== e;
		Q.current = e ?? null, n && (V(!1), U(!0));
	}, [t.endAt]), e(() => {
		H && q("notification_shown", () => o.track("notification_shown", { display: "banner" }));
	}, [H]);
	let ae = (e) => {
		let n = J;
		return n && t.endAt && e >= t.endAt ? _(n.start + n.duration + Math.floor((e - t.endAt) / 6e4)) : n && t.dayAt && e >= t.dayAt ? _(Math.min(n.start + Math.floor((e - t.dayAt) / 6e4), n.start + n.duration - 1)) : T(e);
	}, oe = t.startedAt ?? a(), $ = [];
	if (v) {
		O.forEach((e, t) => $.push({
			k: "fixed",
			i: t,
			at: -3 + t
		})), y && $.push({
			k: "suggest",
			at: 0
		});
		let e = new Set(t.messages.map((e) => e.id));
		for (let n of [...t.messages, ...R.filter((t) => !e.has(t.id))]) $.push({
			k: "msg",
			m: n,
			at: n.at
		});
		for (let e of t.proposals) $.push({
			k: "prop",
			p: e,
			at: e.at
		});
		t.confirmedAt && J && $.push({
			k: "confirm",
			at: t.confirmedAt
		}), t.dayAt && J && $.push({
			k: "day",
			at: t.dayAt
		}), t.endAt && J && $.push({
			k: "notice",
			at: t.endAt
		}), $.sort((e, t) => e.at - t.at);
	}
	e(() => {
		let e = W.current;
		e && e.scrollTo({
			top: e.scrollHeight,
			behavior: "smooth"
		});
	}, [
		$.length,
		y,
		t.proposals.map((e) => `${e.pAgreedAt}${e.rAgreedAt}`).join()
	]);
	let se = j(v && g, () => q("chat_shown", () => o.track("chat_shown"))), ce = j(!!t.endAt && !!J, () => q("notice_viewed", () => o.track("notification_shown", { display: "chat" })));
	function le(e) {
		if (!X) return;
		let t = M();
		S({
			op: t,
			preset: e
		}), o.track("sheet_opened", { mode: e ? "counter" : "new" });
	}
	async function ue(e) {
		e?.preventDefault();
		let t = I.trim();
		if (!t || !g || !y) return;
		let n = crypto.randomUUID(), r = {
			id: n,
			side: i,
			body: t,
			at: a(),
			pending: !0
		};
		z((e) => [...e, r]), L("");
		let s = await o.send(t, n);
		z((e) => e.filter((e) => e.id !== n)), s || L((e) => e || t);
	}
	let de = t.status === "completed", fe = v && !g && !de;
	return /* @__PURE__ */ u("section", {
		className: "phone",
		"aria-label": "チャット画面",
		children: [
			/* @__PURE__ */ u("header", {
				className: `chat-header ${d ? "with-action" : ""}`,
				children: [/* @__PURE__ */ l("button", {
					className: "profile profile-button",
					disabled: !v,
					onClick: () => {
						w(!0), o.track("profile_opened");
					},
					"aria-label": `${h.name}のプロフィールを見る`,
					children: v && /* @__PURE__ */ u(c, { children: [/* @__PURE__ */ u("div", {
						className: "avatar-wrap",
						children: [/* @__PURE__ */ l(A, {
							role: m,
							size: "small"
						}), /* @__PURE__ */ l("span", { className: "online-dot" })]
					}), /* @__PURE__ */ l("div", { children: /* @__PURE__ */ l("div", {
						className: "profile-name",
						children: h.name
					}) })] })
				}), d && v && g && /* @__PURE__ */ l("button", {
					className: "end-link",
					onClick: d,
					children: "体験を中断"
				})]
			}),
			/* @__PURE__ */ u("div", {
				className: "message-list",
				ref: W,
				children: [
					s,
					!v && /* @__PURE__ */ u("div", {
						className: "standby",
						children: [/* @__PURE__ */ l("div", {
							className: "standby-title",
							children: "まもなく開始します"
						}), /* @__PURE__ */ l("p", { children: "準備が整うまで、この画面のままお待ちください。" })]
					}),
					v && /* @__PURE__ */ l("div", {
						className: "day-label",
						ref: se,
						children: "今日"
					}),
					$.map((e) => {
						switch (e.k) {
							case "fixed": {
								let t = O[e.i], n = t.role === p;
								return /* @__PURE__ */ u("div", {
									className: `message-row ${n ? "mine" : ""}`,
									children: [!n && /* @__PURE__ */ l(A, {
										role: m,
										size: "small"
									}), /* @__PURE__ */ u("div", { children: [/* @__PURE__ */ l("div", {
										className: "bubble",
										children: t.text
									}), /* @__PURE__ */ l("div", {
										className: "message-time",
										children: T(oe - t.ago * 6e4)
									})] })]
								}, `f${e.i}`);
							}
							case "suggest": return /* @__PURE__ */ l(N, {
								state: t.confirmedAt ? "confirmed" : Y ? "proposed" : "open",
								disabled: !X,
								onPropose: () => le(null),
								onShown: () => q("suggest_shown", () => o.track("suggestion_shown"))
							}, "suggest");
							case "msg": {
								let t = e.m.side === i;
								return /* @__PURE__ */ u("div", {
									className: `message-row ${t ? "mine" : ""} ${e.m.pending ? "pending" : ""}`,
									children: [!t && /* @__PURE__ */ l(A, {
										role: m,
										size: "small"
									}), /* @__PURE__ */ u("div", { children: [/* @__PURE__ */ l("div", {
										className: "bubble",
										children: e.m.body
									}), /* @__PURE__ */ l("div", {
										className: "message-time",
										children: e.m.pending ? "送信中" : ae(e.m.at)
									})] })]
								}, e.m.id);
							}
							case "prop": return /* @__PURE__ */ l(F, {
								p: e.p,
								me: i,
								myRole: p,
								partnerRole: m,
								confirmed: e.p.id === t.confirmedId,
								canAct: X,
								onAgree: () => o.agree(e.p.id),
								onCounter: () => le({
									date: e.p.date,
									start: e.p.start,
									duration: e.p.duration
								})
							}, `p${e.p.id}`);
							case "confirm": return J && /* @__PURE__ */ l(ee, {
								p: J,
								myRole: p,
								partnerRole: m
							}, "confirm");
							case "day": return J && /* @__PURE__ */ l(te, {
								p: J,
								partnerRole: m
							}, "day");
							case "notice": return J && /* @__PURE__ */ l(ie, {
								time: _(J.start + J.duration),
								refEl: (e) => {
									G.current = e, ce.current = e;
								}
							}, "notice");
						}
					}),
					fe && /* @__PURE__ */ l("div", {
						className: "system-message",
						children: /* @__PURE__ */ l("span", { children: "体験は終了しました。実験者の指示に従ってください。" })
					})
				]
			}),
			/* @__PURE__ */ u("form", {
				className: "composer",
				onSubmit: ue,
				children: [/* @__PURE__ */ l("textarea", {
					value: I,
					onChange: (e) => L(e.target.value),
					onKeyDown: (e) => {
						e.key === "Enter" && !e.shiftKey && !e.nativeEvent.isComposing && e.keyCode !== 229 && (e.preventDefault(), ue());
					},
					rows: 1,
					disabled: !v || !g || !y,
					placeholder: "メッセージを書く",
					"aria-label": "メッセージ"
				}), /* @__PURE__ */ l("button", {
					className: "send-button",
					type: "submit",
					disabled: !I.trim() || !g || !y,
					"aria-label": "送信",
					children: /* @__PURE__ */ l(k, {
						name: "send",
						size: 19
					})
				})]
			}),
			H && J && /* @__PURE__ */ l(re, {
				time: _(J.start + J.duration),
				onClose: () => U(!1),
				onOpen: () => G.current?.scrollIntoView({
					behavior: "smooth",
					block: "center"
				})
			}),
			B && J && /* @__PURE__ */ l(ne, {
				p: J,
				partnerRole: m,
				onDone: () => V(!1)
			}),
			x && /* @__PURE__ */ l(P, {
				preset: x.preset,
				partnerName: h.name,
				onShown: () => {},
				onSubmit: (e) => o.propose(e),
				onClose: () => S(null)
			}, x.op),
			C && /* @__PURE__ */ l("div", {
				className: "modal-layer profile-layer",
				onClick: () => {
					w(!1), o.track("profile_closed");
				},
				children: /* @__PURE__ */ u("div", {
					className: "invite-card profile-card",
					role: "dialog",
					"aria-modal": "true",
					"aria-label": `${h.name}のプロフィール`,
					onClick: (e) => e.stopPropagation(),
					children: [
						/* @__PURE__ */ l("button", {
							className: "modal-close",
							onClick: () => {
								w(!1), o.track("profile_closed");
							},
							"aria-label": "閉じる",
							children: /* @__PURE__ */ l(k, {
								name: "close",
								size: 20
							})
						}),
						/* @__PURE__ */ l(A, { role: m }),
						/* @__PURE__ */ u("dl", { children: [
							/* @__PURE__ */ l("dt", { children: "名前" }),
							/* @__PURE__ */ l("dd", { children: h.label }),
							/* @__PURE__ */ l("dt", { children: "趣味" }),
							/* @__PURE__ */ l("dd", { children: h.hobby }),
							/* @__PURE__ */ l("dt", { children: "自己紹介文" }),
							/* @__PURE__ */ l("dd", { children: h.bio })
						] })
					]
				})
			}),
			de && /* @__PURE__ */ l("div", {
				className: "qd-finish",
				children: /* @__PURE__ */ u("div", {
					className: "qd-finish-card",
					children: [
						/* @__PURE__ */ l("span", {
							className: "qd-finish-icon",
							children: /* @__PURE__ */ l(k, {
								name: "check",
								size: 26,
								stroke: 2.2
							})
						}),
						/* @__PURE__ */ l("h2", { children: "体験は以上で終了です" }),
						/* @__PURE__ */ u("p", { children: [
							"ご協力ありがとうございました。",
							/* @__PURE__ */ l("br", {}),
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
function z({ phase: e, seen: t, busy: n, run: i }) {
	let [a, o] = r(!1);
	return /* @__PURE__ */ u(c, { children: [/* @__PURE__ */ l("button", {
		className: "rp-toggle",
		"aria-expanded": a,
		onClick: () => o(!a),
		children: "研究者用"
	}), a && /* @__PURE__ */ l("aside", {
		className: "rp-panel",
		children: /* @__PURE__ */ u("div", {
			className: "rp-form",
			children: [
				/* @__PURE__ */ l("div", {
					className: "rp-title",
					children: "UI③ 実験進行"
				}),
				/* @__PURE__ */ l("button", {
					className: "rp-primary",
					disabled: n || e !== "confirmed",
					onClick: () => i("day"),
					children: "デート当日に進む"
				}),
				/* @__PURE__ */ l("button", {
					className: "rp-primary",
					disabled: n || e !== "day",
					onClick: () => i("notify"),
					children: "終了時刻まで進める"
				}),
				/* @__PURE__ */ l("button", {
					className: "rp-primary",
					disabled: n || e !== "notified" || !t,
					onClick: () => {
						confirm("体験を終了し、質問票に進みますか？") && i("finish");
					},
					children: "体験を終了する"
				}),
				e === "notified" && !t && /* @__PURE__ */ l("p", { children: "参加者側の通知表示を待っています。" }),
				/* @__PURE__ */ l("button", {
					className: "rp-danger",
					disabled: n,
					onClick: () => {
						confirm("UI③のみ初期化しますか？ 過去の実験記録は残ります。") && i("reset");
					},
					children: "UI③を初期化"
				})
			]
		})
	})] });
}
//#endregion
//#region src/quickDateAdapter.ts
function B(e) {
	let t = [], n;
	for (let { action: r, side: i, at: a, plan: o } of e.history) if (r === "propose") {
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
	let r = (t) => e.history.find((e) => e.action === t)?.at ?? null, i = e.history.find((e) => e.action === "agree" && e.plan.phase === "confirmed");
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
var V = new URLSearchParams(location.search), H = V.get("room") || "", U = V.get("side") === "researcher", W = U ? null : V.get("k"), G = U && V.has("sync");
async function K(e, t, n = {}, r = t?.plan?.version) {
	let i = await a.rpc("quick_date", {
		p_room: H,
		p_token: W,
		p_epoch: t?.epoch ?? null,
		p_version: r ?? null,
		p_action: e,
		p_data: n
	});
	if (i.error || !i.data) throw Error("sync");
	return i.data;
}
//#endregion
//#region src/App.tsx
function q() {
	s(G ? f(H) : null, 3);
	let [t, o] = r(null), [c, d] = r(""), [p, m] = r(!1), h = n(null), g = n(null), v = n(null), y = n(0), b = n(0), x = t?.plan?.phase, S = t?.epoch;
	async function C(e, n, r) {
		let i = e !== "read";
		i && (b.current++, m(!0));
		try {
			let a = await K(e, i ? t : h.current, n, r);
			if (i && g.current?.send({
				type: "broadcast",
				event: "sync",
				payload: {}
			}), "reset" in a) return C("read"), !0;
			let s = h.current;
			return s && (a.epoch < s.epoch || a.epoch === s.epoch && ((a.plan?.version ?? 0) < (s.plan?.version ?? 0) || a.messages.length < s.messages.length)) ? !0 : (y.current = a.now - Date.now(), h.current = a, o(a), d((e) => i || e.startsWith("接続") ? "" : e), !0);
		} catch {
			return d(i ? "操作を反映できませんでした。最新の予定を確認してください。" : "接続を再試行しています…"), i && C("read"), !1;
		} finally {
			i && !--b.current && m(!1);
		}
	}
	if (e(() => {
		let e = a.channel("quick:" + H);
		g.current = e;
		let t = () => void C("read");
		e.on("broadcast", { event: "sync" }, t).subscribe(), t();
		let n = setInterval(t, 3e3);
		return window.addEventListener("focus", t), () => {
			clearInterval(n), window.removeEventListener("focus", t), a.removeChannel(e);
		};
	}, []), e(() => {
		if (!G || x !== "completed") return;
		let e = !0, t = setInterval(async () => {
			let { data: t } = await a.rpc("exp_suite_questionnaire_export", { p_room: H });
			e && t?.some((e) => Number(e.epoch) === S) && location.replace("/admin/?results=" + f(H));
		}, 2e3);
		return () => {
			e = !1, clearInterval(t);
		};
	}, [S, x]), e(() => {
		if (U || x !== "notified" || t?.plan?.seen) return;
		let e = setInterval(() => {
			!document.hidden && v.current === S && !b.current && C("seen");
		}, 500);
		return () => clearInterval(e);
	}, [
		S,
		x,
		t?.plan?.seen
	]), !t?.ready) return /* @__PURE__ */ l("main", {
		className: "app-shell",
		children: c || "接続を待っています…"
	});
	let w = t.side === "researcher" && /* @__PURE__ */ l(z, {
		busy: p,
		phase: x,
		seen: t.plan?.seen,
		run: C
	});
	if (t.legacy || !t.plan) return /* @__PURE__ */ u("main", {
		className: "app-shell",
		children: [
			"以前の体験が残っています。研究者にお知らせください。",
			w,
			c
		]
	});
	if (t.side === "participant" && x === "completed" && W) return /* @__PURE__ */ l(i, {
		room: H,
		epoch: t.epoch,
		gender: t.participantGender,
		accessKey: W
	}, S);
	let T = B(t), E = "予定が更新されたか、接続に失敗しました。最新の予定をご確認ください。";
	return /* @__PURE__ */ u("main", {
		className: "app-shell",
		children: [/* @__PURE__ */ l("div", {
			className: "phone-stage",
			children: /* @__PURE__ */ l(R, {
				state: T,
				me: t.side,
				nowMs: () => Date.now() + y.current,
				actions: {
					send: (e, t) => C("chat", {
						body: e,
						id: t
					}),
					propose: async (e) => await C("propose", {
						start: e.date + "T" + _(e.start).padStart(5, "0"),
						hours: e.duration / 60
					}) ? null : E,
					agree: async (e) => await C("agree", {}, e) ? null : E,
					track: (e) => {
						e === "notification_shown" && (v.current = t.epoch);
					}
				},
				notes: c && /* @__PURE__ */ l("button", {
					role: "alert",
					className: "conn-note",
					onClick: () => d(""),
					children: c
				}),
				onEndByParticipant: t.side === "participant" ? () => {
					confirm("体験を中断しますか？ この回は再開できません。") && C("interrupt");
				} : void 0,
				exitNote: /* @__PURE__ */ l("p", {
					className: "qd-finish-note",
					children: "参加者の画面に質問票が表示されています。"
				})
			}, S)
		}), w]
	});
}
o(d.includes(H) && (U || W) ? /* @__PURE__ */ l(q, {}) : "実験用のリンクから開いてください。");
//#endregion
