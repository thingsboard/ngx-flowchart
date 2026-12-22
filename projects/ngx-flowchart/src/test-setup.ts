///
/// SPDX-FileCopyrightText: Copyright 2016 ThingsBoard, Inc.
/// SPDX-License-Identifier: Apache-2.0
///
import '@angular/compiler';
import jquery from 'jquery';

// The library expects jQuery as a global, see the README.
Object.assign(globalThis, { $: jquery, jQuery: jquery });
