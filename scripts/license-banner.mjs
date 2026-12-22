///
/// SPDX-FileCopyrightText: Copyright 2016 ThingsBoard, Inc.
/// SPDX-License-Identifier: Apache-2.0
///
/*
 * Stamps one licence notice onto each built file a consumer loads, because the
 * source headers do not reliably survive the build. The /*! form makes downstream
 * minifiers keep it.
 */
import { readFileSync, writeFileSync } from 'node:fs';

const BUNDLE = 'dist/ngx-flowchart/fesm2022/ngx-flowchart.mjs';
const TYPES = 'dist/ngx-flowchart/index.d.ts';

const banner = `/*!
 * ngx-flowchart
${readFileSync('license-header.txt', 'utf8').trimEnd().replace(/^/gm, ' * ')}
 *
 * Angular port of ngFlowchart, Copyright (c) 2015 ONE LOGIC, MIT licensed.
 * See LICENSE, NOTICE and licenses/LICENSE-ngFlowchart in this package.
 */
`;

for (const file of [BUNDLE, TYPES]) {
  writeFileSync(file, banner + readFileSync(file, 'utf8'));
}

// Every ";" in the mappings is a line, so this shifts the source map past the banner.
const map = JSON.parse(readFileSync(`${BUNDLE}.map`, 'utf8'));
map.mappings = ';'.repeat(banner.split('\n').length - 1) + map.mappings;
writeFileSync(`${BUNDLE}.map`, JSON.stringify(map));
