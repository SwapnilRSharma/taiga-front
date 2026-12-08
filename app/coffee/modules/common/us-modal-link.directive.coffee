###
# This source code is licensed under the terms of the
# GNU Affero General Public License found in the LICENSE file in
# the root directory of this source tree.
#
# Copyright (c) 2021-present Kaleidos INC
###

module = angular.module("taigaCommon")

UsModalLinkDirective = ($tgStorage, tgLightboxFactory) ->
    link = ($scope, $el, $attrs) ->
        getRef = ->
            # allow either literal/string or expression-evaluated values
            val = $attrs.usRef || $attrs.usref || $el.attr('data-us-ref')
            try
                return parseInt(val, 10)
            catch e
                return null

        isPlainLeftClick = (event) ->
            return event.button == 0 && !event.metaKey && !event.ctrlKey && !event.shiftKey && !event.altKey

        $el.on 'click', (event) ->
            pref = !!$tgStorage.get('us-open-in-modal', false)
            return if !pref
            return if !isPlainLeftClick(event)

            ref = getRef()
            return if !ref

            event.preventDefault()
            # Prevent any other click handlers on the same element (e.g. tgNav) from firing
            event.stopImmediatePropagation()

            onClose = ->
                try
                    $el[0].focus()
                catch e
                    null

            tgLightboxFactory.create("tg-lb-us-detail",
                {
                    "class": "lightbox lightbox-us-detail"
                },
                {
                    usref: ref,
                    onClose: onClose
                }
            )

        $scope.$on "$destroy", ->
            $el.off()

    return {
        restrict: 'A',
        link: link
    }

module.directive("tgUsModalLink", ["$tgStorage", "tgLightboxFactory", UsModalLinkDirective])
