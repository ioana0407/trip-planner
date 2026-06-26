function PhotoToolbar({
    photosCount,
    members,
    currentUserId,
    uploaderFilter,
    onUploaderFilterChange,
}) {
    return (
        <div className="photo-toolbar">
            <div>
                <h2 className="section-title-text">All photos</h2>
                <p className="page-subtitle-text">
                    {photosCount} photo{photosCount === 1 ? '' : 's'} in this album
                </p>
            </div>

            <label className="photo-uploader-filter">
                <span>Uploaded by</span>
                <select
                    className="input"
                    value={uploaderFilter}
                    onChange={(event) => onUploaderFilterChange(event.target.value)}
                >
                    <option value="all">All uploaders</option>
                    <option value={currentUserId}>Me</option>

                    {members
                        .filter((member) => member.user_id !== currentUserId)
                        .map((member) => {
                            const profile = member.profile || member.profiles

                            return (
                                <option key={member.user_id} value={member.user_id}>
                                    {profile?.full_name || profile?.email || 'Member'}
                                </option>
                            )
                        })}
                </select>
            </label>
        </div>
    )
}

export default PhotoToolbar