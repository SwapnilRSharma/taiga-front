###
# This source code is licensed under the terms of the
# GNU Affero General Public License found in the LICENSE file in
# the root directory of this source tree.
#
# Copyright (c) 2021-present Kaleidos INC
###

taiga = @.taiga

module = angular.module("taigaUserStories")

#############################################################################
## User story Detail Lightbox Directive
#############################################################################

UsDetailLightboxDirective = (lightboxService, $tgResources, tgProjectService, $tgTemplate, $compile, $tgNavUrls, $translate, $rootScope) ->
    link = ($scope, $el, $attrs) ->
        # Inputs provided by tgLightboxFactory scope merge
        # - usref: user story ref
        # - onClose: optional callback to restore focus

        $scope.sectionName = $translate.instant("US.SECTION_NAME")

        # Resolve project context from project service (board/backlog pages have it loaded)
        project = tgProjectService.project?.toJS?() || null
        if !project
            throw new Error('Project context not available for US detail lightbox')

        $scope.project = project
        $scope.projectId = project.id

        # Minimal sets used by detail partials
        groupBy = taiga.groupBy
        $scope.statusList = project.us_statuses
        $scope.statusById = groupBy(project.us_statuses, (x) -> x.id)
        $scope.taskStatusById = groupBy(project.task_statuses, (x) -> x.id)
        $scope.pointsList = _.sortBy(project.points, 'order')
        $scope.pointsById = groupBy($scope.pointsList, (e) -> e.id)

        # Meta for redirect on delete
        ctx = {project: project.slug}
        $scope.onDeleteGoToUrl = $tgNavUrls.resolve("project", ctx)

        # Load US and open lightbox
        $tgResources.userstories.getByRef($scope.projectId, $scope.usref, {include_attachments: 1, include_tasks: 1}).then (us) ->
            $scope.us = us
            $scope.usId = us.id
            $rootScope.$broadcast("userstory:loaded", us)
            # compile inner template now that scope is populated
            template = $tgTemplate.get("us/us-detail-lightbox.html", true)
            html = $compile(template)($scope)
            $el.html(html)
            # Open the lightbox, pass onClose to restore focus if provided
            lightboxService.open($el, $scope.onClose)

        $scope.$on "$destroy", ->
            $el.off()

    # Use a child scope so tgLightboxFactory.create can merge params into it and
    # the directive inherits page scope (project, activeUsers, etc.).
    return {
        link: link,
        scope: true
    }

module.directive("tgLbUsDetail", [
    "lightboxService",
    "$tgResources",
    "tgProjectService",
    "$tgTemplate",
    "$compile",
    "$tgNavUrls",
    "$translate",
    "$rootScope",
    UsDetailLightboxDirective
])
