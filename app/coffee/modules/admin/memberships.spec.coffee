###
# This source code is licensed under the terms of the
# GNU Affero General Public License found in the LICENSE file in
# the root directory of this source tree.
###

describe "MembershipsController", ->

    beforeEach module "taigaAdmin"

    beforeEach module ($provide) ->
        $provide.value "tgProjectService", {
            project: {
                toJS: ->
                    id: 1
                    name: "Test project"
                    description: "Test description"
                    i_am_admin: true
                    max_memberships: null
                    total_memberships: 0
            }
        }

        $provide.value "$tgResources", {
            memberships:
                list: sinon.stub().returns({
                    then: (cb) ->
                        cb({
                            models: []
                            current: 1
                            count: 0
                            paginatedBy: 20
                        })
                })
        }

        $provide.value "tgAppMetaService", {
            setAll: sinon.stub()
        }

        $provide.value "$tgAuth", {
            refresh: sinon.stub().returns({ then: (cb) -> cb() })
        }

        null

    it "sets project and canAddUsers on scope", inject ($controller, $rootScope, $translate) ->
        scope = $rootScope.$new()

        sinon.stub($translate, "instant").returns("Members")

        ctrl = $controller "MembershipsController", {
            $scope: scope
        }

        expect(scope.projectId).to.equal 1
        expect(scope.project.name).to.equal "Test project"
        expect(scope.canAddUsers).to.be.true
