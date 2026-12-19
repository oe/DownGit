/***********************************************************
* Developer: Minhas Kamal (minhaskamal024@gmail.com)       *
* Website: https://github.com/MinhasKamal/DownGit          *
* License: MIT License                                     *
***********************************************************/

var downGitModule = angular.module('downGitModule', [
]);

downGitModule.factory('downGitService', [
    '$http',
    '$q',

    function ($http, $q) {
        var repoInfo = {};

        var getAuthHeaders = function () {
            var token = getAccessToken();
            return token ? { Authorization: 'token ' + token } : {};
        };

        var safeDecodeURI = function (str) {
            if (!str) return '';
            try {
                return decodeURI(str);
            } catch (e) {
                return str;
            }
        };

        var safeDecodeURIComponent = function (str) {
            if (!str) return '';
            try {
                return decodeURIComponent(str);
            } catch (e) {
                return str;
            }
        };

        var encodePathSegments = function (path) {
            if (!path) return '';
            return path.split('/').map(function (seg) {
                return encodeURIComponent(safeDecodeURIComponent(seg));
            }).join('/');
        };

        var isRateLimitError = function (error) {
            if (!error || error.status !== 403) return false;
            var remaining = error.headers ? error.headers('X-RateLimit-Remaining') : null;
            if (remaining === '0') return true;
            var msg = error.data && error.data.message ? String(error.data.message) : '';
            return /rate limit/i.test(msg);
        };

        var parseInfo = function (parameters) {
            var cleanUrl = (parameters.url || '').trim();
            var parsedUrl = new URL(cleanUrl);
            var repoPath = parsedUrl.pathname.replace(/\/+$/, '');
            var splitPath = repoPath.split('/');
            var info = {};

            info.author = splitPath[1] || '';
            info.repository = splitPath[2] || '';
            info.type = splitPath[3] || '';
            info.branch = (info.type === 'tree' || info.type === 'blob') ? (splitPath[4] || '') : '';

            info.rootName = safeDecodeURIComponent(splitPath[splitPath.length - 1] || info.repository);
            if (info.branch && splitPath.length > 5) {
                info.resPath = splitPath.slice(5).join('/');
                info.decodedResPath = safeDecodeURI(info.resPath);
            } else {
                info.resPath = '';
                info.decodedResPath = '';
            }

            info.urlPrefix = 'https://api.github.com/repos/' +
                info.author + '/' + info.repository + '/contents/';
            info.urlPostfix = info.branch ? ('?ref=' + encodeURIComponent(safeDecodeURIComponent(info.branch))) : '';

            if (!parameters.fileName || parameters.fileName === '') {
                info.downloadFileName = info.rootName;
            } else {
                info.downloadFileName = parameters.fileName;
            }

            if (parameters.rootDirectory === 'false') {
                info.rootDirectoryName = '';
            } else if (!parameters.rootDirectory || parameters.rootDirectory === '' ||
                parameters.rootDirectory === 'true') {
                info.rootDirectoryName = info.rootName + '/';
            } else {
                info.rootDirectoryName = parameters.rootDirectory + '/';
            }

            return info;
        };

        var notifyCallback = function (callbacks, name, payload) {
            if (callbacks && typeof callbacks[name] === 'function') {
                try {
                    callbacks[name](payload);
                } catch (e) {
                    console.warn('Callback error:', name, e);
                }
            }
        };

        var downloadDir = function (progress, toastr, callbacks) {
            progress.isProcessing.val = true;
            progress.downloadedFiles.val = 0;
            progress.totalFiles.val = 0;

            var dirPaths = [];
            var files = [];
            var requestedPromises = [];
            var runState = {
                aborted: false,
                failedFiles: 0,
                startTime: Date.now()
            };

            notifyCallback(callbacks, 'onStart', { kind: 'dir' });
            dirPaths.push(repoInfo.decodedResPath);
            mapFileAndDirectory(dirPaths, files, requestedPromises, progress, toastr, callbacks, runState);
        };

        var mapFileAndDirectory = function (dirPaths, files, requestedPromises, progress, toastr, callbacks, runState) {
            if (runState.aborted) return;

            var nextDir = dirPaths.pop();
            var requestUrl = repoInfo.urlPrefix + encodePathSegments(nextDir) + repoInfo.urlPostfix;

            $http
                .get(requestUrl, {
                    headers: getAuthHeaders()
                })
                .then(
                    function (response) {
                        if (runState.aborted) return;

                        for (var i = response.data.length - 1; i >= 0; i--) {
                            if (response.data[i].type === 'dir') {
                                dirPaths.push(response.data[i].path);
                            } else {
                                if (response.data[i].download_url) {
                                    getFile(
                                        response.data[i].path,
                                        response.data[i].download_url,
                                        files,
                                        requestedPromises,
                                        progress,
                                        runState
                                    );
                                } else {
                                    console.log(response.data[i]);
                                }
                            }
                        }

                        if (dirPaths.length <= 0) {
                            downloadFiles(files, requestedPromises, progress, toastr, callbacks, runState);
                        } else {
                            mapFileAndDirectory(
                                dirPaths,
                                files,
                                requestedPromises,
                                progress,
                                toastr,
                                callbacks,
                                runState
                            );
                        }
                    },
                    function (error) {
                        runState.aborted = true;
                        progress.isProcessing.val = false;
                        console.warn('Directory fetch failed:', error);

                        if (isRateLimitError(error)) {
                            notifyCallback(callbacks, 'onRateLimit', error);
                            notifyCallback(callbacks, 'onError', { reason: 'rate_limit', error: error });
                        } else if (error && error.status === 404) {
                            toastr.warning('Not found (404). Please check the URL or sign in for private repos.', {
                                iconClass: 'toast-down'
                            });
                            notifyCallback(callbacks, 'onError', { reason: 'not_found', error: error });
                        } else {
                            toastr.warning('Error! Failed to read directory contents from GitHub.', {
                                iconClass: 'toast-down'
                            });
                            notifyCallback(callbacks, 'onError', { reason: 'network', error: error });
                        }
                    }
                );
        };

        var downloadFiles = function (files, requestedPromises, progress, toastr, callbacks, runState) {
            var zip = new JSZip();
            $q.all(requestedPromises).then(function () {
                if (runState.aborted) return;

                if (files.length === 0 && runState.failedFiles > 0) {
                    progress.isProcessing.val = false;
                    toastr.warning('Error! Failed to download files from GitHub.', {
                        iconClass: 'toast-down'
                    });
                    notifyCallback(callbacks, 'onError', { reason: 'all_files_failed' });
                    return;
                }

                var prefixLen = repoInfo.decodedResPath ? (repoInfo.decodedResPath.length + 1) : 0;
                for (var i = files.length - 1; i >= 0; i--) {
                    zip.file(
                        repoInfo.rootDirectoryName + files[i].path.substring(prefixLen),
                        files[i].data
                    );
                }

                progress.isProcessing.val = false;
                if (runState.failedFiles > 0) {
                    toastr.warning(
                        'Downloaded ' + files.length + ' files (' + runState.failedFiles + ' failed).',
                        { iconClass: 'toast-down' }
                    );
                }

                zip.generateAsync({ type: 'blob' }).then(function (content) {
                    saveAs(content, repoInfo.downloadFileName + '.zip');
                    notifyCallback(callbacks, 'onComplete', {
                        kind: 'dir',
                        total: files.length,
                        failed: runState.failedFiles,
                        durationMs: Date.now() - runState.startTime
                    });
                });
            });
        };

        var getFile = function (path, url, files, requestedPromises, progress, runState) {
            var promise = $http.get(url, { responseType: 'arraybuffer' }).then(function (file) {
                files.push({ path: path, data: file.data });
                progress.downloadedFiles.val = files.length;
            }, function (error) {
                runState.failedFiles += 1;
                console.warn('File download failed:', path, error);
            });

            requestedPromises.push(promise);
            progress.totalFiles.val = requestedPromises.length;
        };

        var downloadFile = function (url, progress, toastr, callbacks) {
            progress.isProcessing.val = true;
            progress.downloadedFiles.val = 0;
            progress.totalFiles.val = 1;
            var startTime = Date.now();

            notifyCallback(callbacks, 'onStart', { kind: 'file' });

            var zip = new JSZip();
            $http
                .get(url, { responseType: 'arraybuffer' })
                .then(
                    function (file) {
                        progress.downloadedFiles.val = 1;
                        zip.file(repoInfo.rootName, file.data);

                        progress.isProcessing.val = false;
                        zip.generateAsync({ type: 'blob' }).then(function (content) {
                            saveAs(content, repoInfo.downloadFileName + '.zip');
                            notifyCallback(callbacks, 'onComplete', {
                                kind: 'file',
                                total: 1,
                                failed: 0,
                                durationMs: Date.now() - startTime
                            });
                        });
                    },
                    function (error) {
                        console.warn('Single file download failed:', error);
                        progress.isProcessing.val = false;
                        toastr.warning('Error! Server failure or wrong URL.', {
                            iconClass: 'toast-down'
                        });
                        notifyCallback(callbacks, 'onError', { reason: 'file_fetch_failed', error: error });
                    }
                );
        };

        return {
            downloadZippedFiles: function (parameters, progress, toastr, callbacks) {
                try {
                    repoInfo = parseInfo(parameters);
                } catch (e) {
                    toastr.warning('Invalid URL!', { iconClass: 'toast-down' });
                    notifyCallback(callbacks, 'onError', { reason: 'invalid_url', error: e });
                    return;
                }

                if (!repoInfo.resPath || repoInfo.resPath === '') {
                    var archiveRef = repoInfo.branch
                        ? encodeURIComponent(safeDecodeURIComponent(repoInfo.branch))
                        : 'HEAD';

                    var downloadUrl = 'https://github.com/' + repoInfo.author + '/' +
                        repoInfo.repository + '/archive/' + archiveRef + '.zip';

                    notifyCallback(callbacks, 'onStart', { kind: 'repo' });
                    window.location = downloadUrl;
                    notifyCallback(callbacks, 'onComplete', {
                        kind: 'repo',
                        total: 1,
                        failed: 0,
                        durationMs: 0
                    });
                } else {
                    $http
                        .get(
                            repoInfo.urlPrefix +
                            encodePathSegments(repoInfo.decodedResPath) +
                            repoInfo.urlPostfix,
                            { headers: getAuthHeaders() }
                        )
                        .then(
                            function (response) {
                                if (Array.isArray(response.data)) {
                                    downloadDir(progress, toastr, callbacks);
                                } else {
                                    downloadFile(
                                        response.data.download_url,
                                        progress,
                                        toastr,
                                        callbacks
                                    );
                                }
                            },
                            function (error) {
                                if (isRateLimitError(error)) {
                                    progress.isProcessing.val = false;
                                    notifyCallback(callbacks, 'onRateLimit', error);
                                    notifyCallback(callbacks, 'onError', { reason: 'rate_limit', error: error });
                                    return;
                                }

                                if (error && error.status === 404) {
                                    progress.isProcessing.val = false;
                                    toastr.warning('Not found (404). Check the URL, or sign in with GitHub Auth for private repos.', {
                                        iconClass: 'toast-down'
                                    });
                                    notifyCallback(callbacks, 'onError', { reason: 'not_found', error: error });
                                    return;
                                }

                                console.log('probable big file.');
                                downloadFile(
                                    'https://raw.githubusercontent.com/' +
                                    repoInfo.author +
                                    '/' +
                                    repoInfo.repository +
                                    '/' +
                                    repoInfo.branch +
                                    '/' +
                                    repoInfo.resPath,
                                    progress,
                                    toastr,
                                    callbacks
                                );
                            }
                        );
                }
            }
        };
    }
]);
