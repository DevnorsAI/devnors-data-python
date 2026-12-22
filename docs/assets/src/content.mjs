// Every fact the images show, in one place. Only real public facts (see the repo's README rules):
// - Civil Code articles 562, 563 and 565, checked word for word against the published text of
//   《中华人民共和国民法典》 (book 3, chapter 7, 合同的权利义务终止). Articles carry no official
//   titles, so none are drawn. The order of the demo hits is illustrative, not a recorded response;
//   the README captions say "可命中…等条文" and never claim a ranking.
// - source_url points at 全国人大法律法规数据库 (flk.npc.gov.cn), one of the official sources the
//   company names publicly; the rest of the URL is elided.
// - The package version is read from devnors_data/__init__.py, so a re-export after a release stays true.
// Field names (law_name, article_no, content, source_url) match capabilities.json legal/law_article.
// IDs and URLs are elided with "…". Never add hit counts, prices or other numbers that did not come
// from a real call.
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const here = path.dirname(fileURLToPath(import.meta.url));
const init = fs.readFileSync(path.resolve(here, '../../../devnors_data/__init__.py'), 'utf8');
export const VERSION = (init.match(/__version__\s*=\s*["']([^"']+)["']/) || [])[1];
if (!VERSION) throw new Error('could not read __version__ from devnors_data/__init__.py');

export const LAW_NAME = '中华人民共和国民法典';
export const ART563 = {
  no: '第五百六十三条',
  lead: '有下列情形之一的，当事人可以解除合同：',
  item1: '（一）因不可抗力致使不能实现合同目的；……',
};
// article_no of three articles on contract termination (demo output: article_no + source_url)
export const DEMO_HITS = ['第五百六十二条', '第五百六十三条', '第五百六十五条'];
// 全国人大法律法规数据库, one of the official sources the company names publicly
export const SOURCE_URL = 'https://flk.npc.gov.cn/…';
export const REPO_URL = 'github.com/DevnorsAI/devnors-data-python';
